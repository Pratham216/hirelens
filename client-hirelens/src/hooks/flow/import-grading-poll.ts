import { useTaskPoll } from "@hirelens/realtime/use-task-poll";
import { useCallback, useRef, useState } from "react";
import { useTimeout } from "usehooks-ts";
import { queryKeys } from "@/api/query-keys";
import {
  type GradingBatchTask,
  getGradingBatchTask,
} from "@/services/job-more-details/grade-imported-candidates.service";
import type { ImportCandidatePreview } from "@/types/job-more-details";

const GRADING_STUCK_TIMEOUT_MS = 10 * 60 * 1000;

export interface UseImportGradingPollOptions {
  handleProgressState: (
    progressMap?: Record<string, { progress: number; done: boolean }>
  ) => void;
  handleCompletedState: (candidates: ImportCandidatePreview[]) => void;
  handleFailedState: (errorMsg?: string) => void;
}

export function useImportGradingPoll(options: UseImportGradingPollOptions) {
  const [activeProcessId, setActiveProcessId] = useState<string | null>(null);
  const pollCandidatesRef = useRef<ImportCandidatePreview[]>([]);

  const [watchdogDeadline, setWatchdogDeadline] = useState<number | null>(null);

  const { handleProgressState, handleCompletedState, handleFailedState } =
    options;

  useTimeout(
    () => {
      if (activeProcessId === null) {
        return;
      }
      setActiveProcessId(null);
      setWatchdogDeadline(null);
      handleFailedState(
        "Grading is taking longer than expected. It may have stalled — please retry."
      );
    },
    watchdogDeadline === null
      ? null
      : Math.max(0, watchdogDeadline - Date.now())
  );

  const clearTaskPoll = useCallback(() => {
    setActiveProcessId(null);
    setWatchdogDeadline(null);
  }, []);

  const subscribeToGradingProcess = useCallback(
    (processId: string, candidates: ImportCandidatePreview[]) => {
      setActiveProcessId(processId);
      pollCandidatesRef.current = candidates;
      setWatchdogDeadline(Date.now() + GRADING_STUCK_TIMEOUT_MS);
    },
    []
  );

  useTaskPoll<GradingBatchTask | null, ImportCandidatePreview[]>({
    queryKey: queryKeys.processing.task(activeProcessId ?? ""),
    enabled: Boolean(activeProcessId),
    fetch: (signal) => getGradingBatchTask(activeProcessId as string, signal),
    isTerminal: (task) =>
      task?.state === "completed" || task?.state === "failed",
    onProgress: (task) => {
      if (task && task.state !== "completed" && task.state !== "failed") {
        handleProgressState(task.result?.progressMap);
      }
    },
    pickResult: (task) =>
      task?.state === "completed" ? pollCandidatesRef.current : undefined,
    onCompleted: (candidates) => {
      setActiveProcessId(null);
      setWatchdogDeadline(null);
      handleCompletedState(candidates);
    },
    onFailed: (task) => {
      setActiveProcessId(null);
      setWatchdogDeadline(null);
      handleFailedState(
        typeof task?.error === "string" && task.error.length > 0
          ? task.error
          : undefined
      );
    },
    onFetchGiveUp: () => {
      setActiveProcessId(null);
      setWatchdogDeadline(null);
      handleFailedState(
        "Lost connection to the server while grading. Please check the server and retry."
      );
    },
  });

  return {
    activeProcessId,
    subscribeToGradingProcess,
    clearTaskPoll,
  };
}
