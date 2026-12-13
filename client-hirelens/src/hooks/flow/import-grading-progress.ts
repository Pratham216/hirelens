import type { RefObject } from "react";
import { useCallback, useState } from "react";
import { useTimeout } from "usehooks-ts";
import { notify } from "@/services/notify";
import type { ImportCandidatePreview } from "@/types/job-more-details";
import { mergeImportGradingProgressMap } from "@/utils/map/grading-status";
import type { ImportGradingProgress } from "./import-grading-cancel";

export interface UseImportGradingProgressOptions {
  onAllDone?: (durationMs?: number) => void;
  gradingStartTimeRef: RefObject<number | null>;
}

export function useImportGradingProgress({
  onAllDone,
  gradingStartTimeRef,
}: UseImportGradingProgressOptions) {
  const [gradingProgressMap, setGradingProgressMap] = useState<
    Record<string, ImportGradingProgress>
  >({});
  const [totalGraded, setTotalGraded] = useState(0);
  const [gradingSucceeded, setGradingSucceeded] = useState(false);
  const [pendingDoneDuration, setPendingDoneDuration] = useState<
    number | null | undefined
  >(null);
  const [pendingDoneActive, setPendingDoneActive] = useState(false);

  useTimeout(
    () => {
      onAllDone?.(pendingDoneDuration ?? undefined);
      setPendingDoneActive(false);
    },
    pendingDoneActive ? 600 : null
  );

  const setProgress = useCallback(
    (candidateId: string, progress: number, done = false) => {
      setGradingProgressMap((prev) => {
        const current = prev[candidateId];
        if (current && (current.done || current.progress >= progress)) {
          return prev;
        }
        return {
          ...prev,
          [candidateId]: { progress, done },
        };
      });
    },
    []
  );

  const handleCompletedState = useCallback(
    (candidates: ImportCandidatePreview[]) => {
      const completedMap: Record<string, ImportGradingProgress> = {};
      for (const c of candidates) {
        completedMap[c._id] = { progress: 100, done: true };
      }
      setGradingProgressMap(completedMap);
      setTotalGraded(candidates.length);
      setGradingSucceeded(true);
      const startTime = gradingStartTimeRef.current;
      const duration = startTime ? Date.now() - startTime : undefined;

      setPendingDoneDuration(duration);
      setPendingDoneActive(true);
    },
    [gradingStartTimeRef]
  );

  const handleFailedState = useCallback((errorMsg?: string) => {
    notify.error(errorMsg || "Grading failed for one or more candidates.");
  }, []);

  const handleProgressState = useCallback(
    (progressMap?: Record<string, { progress: number; done: boolean }>) => {
      if (!progressMap) {
        return;
      }
      setGradingProgressMap((prev) => {
        const { nextMap, gradedCount } = mergeImportGradingProgressMap(
          prev,
          progressMap
        );
        setTotalGraded(gradedCount);
        return nextMap;
      });
    },
    []
  );

  return {
    gradingProgressMap,
    setGradingProgressMap,
    totalGraded,
    setTotalGraded,
    gradingSucceeded,
    setGradingSucceeded,
    setProgress,
    handleCompletedState,
    handleFailedState,
    handleProgressState,
  };
}
