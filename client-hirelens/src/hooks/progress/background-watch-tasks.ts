import {
  DEFAULT_MAX_CONSECUTIVE_POLL_ERRORS,
  STANDARD_POLL_INTERVAL_MS,
} from "@hirelens/realtime/polling-fallback";
import { isPermanentFetchError } from "@hirelens/realtime/task-poll-helpers";
import type { Query, UseQueryOptions } from "@tanstack/react-query";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useMap } from "usehooks-ts";
import { queryKeys } from "@/api/query-keys";
import { getGradingTaskSnapshot } from "@/services/job-more-details/cv-grading.service";
import type { BackgroundProcessingTask } from "@/store/stores/processing-tasks-store";
import { useProcessingTasksStore } from "@/store/stores/processing-tasks-store";
import { showGlobalProcessingToast } from "../../utils/error/processing-toasts";

interface TaskSnapshot {
  state?: string;
  error?: string | null;
}

function isFailed(data: TaskSnapshot | undefined): boolean {
  return !!data && data.state === "failed";
}

function isSettled(data: TaskSnapshot | undefined): boolean {
  if (!data) {
    return false;
  }
  return data.state === "completed" || data.state === "failed";
}

interface JobSettleCounts {
  failedCount: number;
  processedCount: number;
}

function countSettledJob(
  jobTasks: BackgroundProcessingTask[],
  statusByTaskId: Map<string, TaskSnapshot | undefined>
): (JobSettleCounts & { allSettled: boolean }) | null {
  let failedCount = 0;
  let processedCount = 0;

  for (const task of jobTasks) {
    const data = statusByTaskId.get(task.taskId);
    if (!isSettled(data)) {
      return null;
    }
    if (isFailed(data)) {
      failedCount += 1;
    } else {
      processedCount += 1;
    }
  }
  return { failedCount, processedCount, allSettled: true };
}

function groupTasksByJob(
  tasks: BackgroundProcessingTask[]
): Map<string, BackgroundProcessingTask[]> {
  const byJob = new Map<string, BackgroundProcessingTask[]>();
  for (const task of tasks) {
    const list = byJob.get(task.jobId) ?? [];
    list.push(task);
    byJob.set(task.jobId, list);
  }
  return byJob;
}

function useWatchProcessingTasks(onNavigate: (path: string) => void): void {
  const tasks = useProcessingTasksStore((s) => s.tasks);
  const clearTasksForJob = useProcessingTasksStore((s) => s.clearTasksForJob);
  const queryClient = useQueryClient();
  const [toastedJobs, { set: markJobToasted }] = useMap<string, true>([]);

  const maybeToastSettledJobs = useCallback(
    (resolvedTaskId: string, resolvedData: TaskSnapshot | null) => {
      const storeTasks = useProcessingTasksStore.getState().tasks;
      if (storeTasks.length === 0) {
        return;
      }

      const statusByTaskId = new Map<string, TaskSnapshot | undefined>();
      for (const task of storeTasks) {
        if (task.taskId === resolvedTaskId) {
          statusByTaskId.set(task.taskId, resolvedData ?? undefined);
        } else {
          statusByTaskId.set(
            task.taskId,
            queryClient.getQueryData<TaskSnapshot | null>(
              queryKeys.processing.task(task.taskId)
            ) ?? undefined
          );
        }
      }

      for (const [jobId, jobTasks] of groupTasksByJob(storeTasks)) {
        if (toastedJobs.has(jobId)) {
          continue;
        }

        const counts = countSettledJob(jobTasks, statusByTaskId);
        if (!counts) {
          continue;
        }

        markJobToasted(jobId, true);
        const meta = jobTasks[0];
        clearTasksForJob(jobId);
        showGlobalProcessingToast({
          jobId,
          jobTitle: meta.jobTitle,
          processedCount: counts.processedCount,
          failedCount: counts.failedCount,
          onNavigate,
          duplicateCount: meta.duplicateCount,
          totalTimeMs: Date.now() - meta.startedAt,
        });
      }
    },
    [queryClient, clearTasksForJob, onNavigate, toastedJobs, markJobToasted]
  );

  const fetchErrorCountsRef = useRef(new Map<string, number>());
  const fetchSnapshot = (taskId: string): Promise<TaskSnapshot | null> =>
    getGradingTaskSnapshot(taskId).then(
      (snapshot) => {
        fetchErrorCountsRef.current.delete(taskId);
        return snapshot;
      },
      (error: unknown) => {
        const counts = fetchErrorCountsRef.current;
        counts.set(taskId, (counts.get(taskId) ?? 0) + 1);
        return Promise.reject(error);
      }
    );

  useQueries({
    queries: tasks.map(
      (
        task
      ): UseQueryOptions<TaskSnapshot | null, Error, TaskSnapshot | null> => ({
        queryKey: queryKeys.processing.task(task.taskId),
        queryFn: async (): Promise<TaskSnapshot | null> => {
          const snapshot = await fetchSnapshot(task.taskId);
          maybeToastSettledJobs(task.taskId, snapshot);
          return snapshot;
        },
        enabled: !!task.taskId,
        refetchInterval: (
          query: Query<TaskSnapshot | null, Error>
        ): number | false => {
          const snapshot = query.state.data ?? undefined;
          if (isSettled(snapshot)) {
            return false;
          }
          if (
            isPermanentFetchError(query.state.fetchFailureReason) ||
            (fetchErrorCountsRef.current.get(task.taskId) ?? 0) >=
              DEFAULT_MAX_CONSECUTIVE_POLL_ERRORS
          ) {
            return false;
          }
          return STANDARD_POLL_INTERVAL_MS;
        },
        refetchOnWindowFocus: false,
      })
    ),
  });
}

export function ProcessingToastWatcher(): null {
  const navigate = useNavigate();
  useWatchProcessingTasks(navigate);
  return null;
}
