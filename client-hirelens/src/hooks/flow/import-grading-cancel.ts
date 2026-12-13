import type { Dispatch, SetStateAction } from "react";
import { useCallback } from "react";
import { captureError } from "@/services/analytics";
import { cancelProcessing } from "@/services/job-more-details/cancel-processing.service";
import { notify } from "@/services/notify";
import type { ImportCandidatePreview } from "@/types/job-more-details";

export interface ImportGradingProgress {
  progress: number;
  done: boolean;
}

export interface UseImportGradingCancelParams {
  isBackgroundProcessing: boolean;
  activeProcessId: string | null;
  startGradingAbort: () => AbortController;
  abortGrading: () => void;
  setGradingSession: (
    session: { id: number; candidates: ImportCandidatePreview[] } | null
  ) => void;
  clearTaskPoll: () => void;
  clearFakeProgressTimers: () => void;
  setGradingProgressMap: Dispatch<
    SetStateAction<Record<string, ImportGradingProgress>>
  >;
  setIsBackgroundProcessing: Dispatch<SetStateAction<boolean>>;
  setIsCancelling: Dispatch<SetStateAction<boolean>>;
}

export function useImportGradingCancel({
  activeProcessId,
  abortGrading,
  setGradingSession,
  clearTaskPoll,
  clearFakeProgressTimers,
  setGradingProgressMap,
  setIsBackgroundProcessing,
  setIsCancelling,
}: UseImportGradingCancelParams) {
  const handleCancel = useCallback(() => {
    setIsCancelling(true);
    abortGrading();
    setGradingSession(null);
    clearTaskPoll();
    clearFakeProgressTimers();

    if (activeProcessId) {
      const processId = activeProcessId;
      cancelProcessing(processId)
        .then((cancelled) => {
          if (cancelled) {
            notify.dismiss();
            notify.success("Processing cancelled successfully!");
          }
        })
        .catch((err) =>
          captureError(err, {
            message: "Failed to cancel processing on server:",
          })
        );
    }

    setGradingProgressMap({});
    setIsBackgroundProcessing(false);
    notify.dismiss();
    setIsCancelling(false);
  }, [
    clearTaskPoll,
    clearFakeProgressTimers,
    activeProcessId,
    abortGrading,
    setGradingSession,
    setGradingProgressMap,
    setIsBackgroundProcessing,
    setIsCancelling,
  ]);

  const handleContinueBackground = useCallback(() => {
    setIsBackgroundProcessing(true);
    notify.dismiss();
    notify.success(
      "Processing continues in background. Changes will appear automatically."
    );
  }, [setIsBackgroundProcessing]);

  return { handleCancel, handleContinueBackground };
}

export function useImportGradingReset({
  isBackgroundProcessing,
  activeProcessId,
  abortGrading,
  setGradingSession,
  clearTaskPoll,
  clearFakeProgressTimers,
  setGradingProgressMap,
  setIsGrading,
  setIsBackgroundProcessing,
  setIsCancelling,
  setGradingSucceeded,
  setTotalGraded,
}: UseImportGradingCancelParams & {
  setIsGrading: Dispatch<SetStateAction<boolean>>;
  setGradingSucceeded: Dispatch<SetStateAction<boolean>>;
  setTotalGraded: Dispatch<SetStateAction<number>>;
}) {
  return useCallback(
    (force = false) => {
      if (!force && isBackgroundProcessing) {
        return;
      }

      abortGrading();
      setGradingSession(null);
      clearTaskPoll();
      clearFakeProgressTimers();

      if (activeProcessId) {
        const processId = activeProcessId;
        cancelProcessing(processId)
          .then((cancelled) => {
            if (cancelled) {
              notify.dismiss();
              notify.success("Processing cancelled successfully!");
            }
          })
          .catch((err) =>
            captureError(err, {
              message:
                "Failed to cancel processing on server during resetState:",
            })
          );
      }

      setGradingProgressMap({});
      setIsGrading(false);
      setIsBackgroundProcessing(false);
      setIsCancelling(false);
      setGradingSucceeded(false);
      setTotalGraded(0);
    },
    [
      clearTaskPoll,
      clearFakeProgressTimers,
      activeProcessId,
      isBackgroundProcessing,
      abortGrading,
      setGradingSession,
      setGradingProgressMap,
      setIsGrading,
      setIsBackgroundProcessing,
      setIsCancelling,
      setGradingSucceeded,
      setTotalGraded,
    ]
  );
}
