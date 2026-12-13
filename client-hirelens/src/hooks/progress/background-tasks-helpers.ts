import { useCallback, useState } from "react";
import { useProcessingTasksStore } from "@/store/stores/processing-tasks-store";
import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import {
  hasActiveBackgroundProcessing,
  isBackgroundGradingComplete,
} from "@/utils/feedback/toasts";
import { timeTracker } from "@/utils/format/date-time";
export interface UseBackgroundProcessingPollingParams {
  allCandidates: Candidate[];
  jobDetails: JobDetails | null;
}

interface BackgroundProcessingState {
  isActive: boolean;
  jobId: string | null;
  jobTitle: string | null;
  startedAt: number | null;
}

const idleBackgroundState: BackgroundProcessingState = {
  isActive: false,
  jobId: null,
  jobTitle: null,
  startedAt: null,
};

function startBackgroundIfNeeded(
  hasActive: boolean,
  isActive: boolean,
  jobDetails: JobDetails | null,
  setBg: (state: BackgroundProcessingState) => void
): boolean {
  if (!(hasActive && !isActive && jobDetails)) {
    return false;
  }
  setBg({
    isActive: true,
    jobId: jobDetails._id ?? null,
    jobTitle: jobDetails.job_title ?? null,
    startedAt: Date.now(),
  });
  return true;
}

function completeBackgroundIfNeeded(
  hasActive: boolean,
  bg: BackgroundProcessingState,
  allCandidates: Candidate[],
  setBg: (state: BackgroundProcessingState) => void
): boolean {
  if (!(!hasActive && bg.isActive)) {
    return false;
  }
  if (isBackgroundGradingComplete(allCandidates, bg.startedAt, bg.isActive)) {
    timeTracker.resetTimers();
    setBg(idleBackgroundState);
  }
  return true;
}

function flushIdleBackgroundMetricsIfNeeded(
  hasActive: boolean,
  setBg: (state: BackgroundProcessingState) => void
): void {
  if (hasActive) {
    return;
  }
  const stepTimes = timeTracker.getStepTimes();
  if (!(stepTimes.background && stepTimes.background > 0)) {
    return;
  }
  timeTracker.resetTimers();
  setBg(idleBackgroundState);
}

export function useBackgroundProcessingPolling({
  allCandidates,
  jobDetails,
}: UseBackgroundProcessingPollingParams): void {
  const [bg, setBg] = useState<BackgroundProcessingState>(idleBackgroundState);

  const hasActive = hasActiveBackgroundProcessing(
    allCandidates,
    Boolean(jobDetails)
  );

  if (
    !(
      startBackgroundIfNeeded(hasActive, bg.isActive, jobDetails, setBg) ||
      completeBackgroundIfNeeded(hasActive, bg, allCandidates, setBg)
    )
  ) {
    flushIdleBackgroundMetricsIfNeeded(hasActive, setBg);
  }
}

export function useGlobalBackgroundProcessing() {
  const registerBackgroundTask = useCallback(
    (
      taskId: string,
      jobId: string,
      jobTitle: string,
      duplicateCount?: number
    ) => {
      if (!taskId) {
        return;
      }
      const startedAt = Date.now();
      const store = useProcessingTasksStore.getState();
      store.startSession({
        jobId,
        jobTitle,
        startedAt,
        duplicateCount: duplicateCount ?? 0,
      });
      store.registerTask({
        taskId,
        jobId,
        jobTitle,
        startedAt,
        duplicateCount: duplicateCount ?? 0,
      });
    },
    []
  );

  const registerBackgroundTasks = useCallback(
    (
      taskIds: string[],
      jobId: string,
      jobTitle: string,
      duplicateCount?: number
    ) => {
      const startedAt = Date.now();
      const store = useProcessingTasksStore.getState();
      store.startSession({
        jobId,
        jobTitle,
        startedAt,
        duplicateCount: duplicateCount ?? 0,
      });
      store.registerTasks(
        taskIds.filter(Boolean).map((taskId) => ({
          taskId,
          jobId,
          jobTitle,
          startedAt,
          duplicateCount: duplicateCount ?? 0,
        }))
      );
    },
    []
  );

  const clearBackgroundTasks = useCallback((jobId?: string) => {
    if (jobId) {
      useProcessingTasksStore.getState().clearTasksForJob(jobId);
      return;
    }
    useProcessingTasksStore.getState().clearAll();
  }, []);

  return {
    registerBackgroundTask,
    registerBackgroundTasks,
    clearBackgroundTasks,

    stopBackgroundPolling: clearBackgroundTasks,
  };
}
