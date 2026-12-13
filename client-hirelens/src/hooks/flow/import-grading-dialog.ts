import { useAbortHolder } from "@hirelens/client-utils/use-abort-holder";
import type { Dispatch, SetStateAction } from "react";
import { useCallback, useRef, useState } from "react";
import { useTimeout } from "usehooks-ts";
import type { ImportCandidatePreview } from "@/types/job-more-details";
import { useImportGradingLifecycle } from "./import-grading-lifecycle";
import { useImportGradingPoll } from "./import-grading-poll";
import { useImportGradingProgress } from "./import-grading-progress";

export const useImportDialog = (
  targetJobId: string,
  onAllDone?: (durationMs?: number) => void
) => {
  const [gradingPhase, setGradingPhase] = useState<
    "idle" | "grading" | "background"
  >("idle");
  const isGrading = gradingPhase !== "idle";
  const isBackgroundProcessing = gradingPhase === "background";
  const setIsGrading: Dispatch<SetStateAction<boolean>> = (action) => {
    setGradingPhase((prev) => {
      const current = prev !== "idle";
      const next =
        typeof action === "function"
          ? (action as (prevValue: boolean) => boolean)(current)
          : action;
      if (next) {
        return prev === "idle" ? "grading" : prev;
      }
      return "idle";
    });
  };
  const setIsBackgroundProcessing: Dispatch<SetStateAction<boolean>> = (
    action
  ) => {
    setGradingPhase((prev) => {
      const current = prev === "background";
      const next =
        typeof action === "function"
          ? (action as (prevValue: boolean) => boolean)(current)
          : action;
      if (next) {
        return "background";
      }
      return prev === "background" ? "grading" : prev;
    });
  };
  const [isCancelling, setIsCancelling] = useState(false);

  const gradingAbort = useAbortHolder();

  const gradingSessionRef = useRef<{
    id: number;
    candidates: ImportCandidatePreview[];
  } | null>(null);
  const setGradingSession = (
    session: { id: number; candidates: ImportCandidatePreview[] } | null
  ) => {
    gradingSessionRef.current = session;
  };
  const gradingStartTimeRef = useRef<number | null>(null);
  const setGradingStartTime = useCallback(
    (action: SetStateAction<number | null>) => {
      gradingStartTimeRef.current =
        typeof action === "function"
          ? (action as (prev: number | null) => number | null)(
              gradingStartTimeRef.current
            )
          : action;
    },
    []
  );

  const {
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
  } = useImportGradingProgress({
    onAllDone,
    gradingStartTimeRef,
  });

  const [fakeProgressSeq, setFakeProgressSeq] = useState(0);
  const fakeCandidatesRef = useRef<ImportCandidatePreview[]>([]);
  const clearFakeProgressTimers = useCallback(() => {
    fakeCandidatesRef.current = [];
    setFakeProgressSeq(0);
  }, []);
  useTimeout(
    () => {
      for (const candidate of fakeCandidatesRef.current) {
        setProgress(candidate._id, 70);
      }
    },
    fakeProgressSeq > 0 ? 400 : null
  );
  useTimeout(
    () => {
      for (const candidate of fakeCandidatesRef.current) {
        setProgress(candidate._id, 90);
      }
    },
    fakeProgressSeq > 0 ? 800 : null
  );
  const startFakeProgressTimers = useCallback(
    (candidates: ImportCandidatePreview[]) => {
      fakeCandidatesRef.current = candidates;
      setFakeProgressSeq((seq) => seq + 1);
    },
    []
  );

  const { activeProcessId, subscribeToGradingProcess, clearTaskPoll } =
    useImportGradingPoll({
      handleProgressState,
      handleCompletedState: (candidates) => {
        setIsGrading(false);
        setIsBackgroundProcessing(false);
        setGradingSession(null);
        clearFakeProgressTimers();
        handleCompletedState(candidates);
      },
      handleFailedState: (errorMsg) => {
        setIsGrading(false);
        setIsBackgroundProcessing(false);
        setGradingSession(null);
        clearTaskPoll();
        clearFakeProgressTimers();
        handleFailedState(errorMsg);
      },
    });

  const { resetState, startGrading, handleCancel, handleContinueBackground } =
    useImportGradingLifecycle({
      targetJobId,
      isBackgroundProcessing,
      activeProcessId,
      startGradingAbort: gradingAbort.start,
      abortGrading: gradingAbort.abort,
      setGradingSession,
      setGradingStartTime,
      clearTaskPoll,
      clearFakeProgressTimers,
      startFakeProgressTimers,
      setGradingProgressMap,
      setIsGrading,
      setIsBackgroundProcessing,
      setIsCancelling,
      setGradingSucceeded,
      setTotalGraded,
      subscribeToGradingProcess,
    });

  return {
    gradingProgressMap,
    isGrading,
    isBackgroundProcessing,
    isCancelling,
    gradingSucceeded,
    totalGraded,
    startGrading,
    handleCancel,
    handleContinueBackground,
    resetState,
  };
};
