import type { Dispatch, SetStateAction } from "react";
import { useCallback } from "react";
import { gradeImportedCandidatesBatch } from "@/services/job-more-details/grade-imported-candidates.service";
import { notify } from "@/services/notify";
import type { ImportCandidatePreview } from "@/types/job-more-details";
import { isGradingAbortError } from "@/utils/map/grading-status";
import type { ImportGradingProgress } from "./import-grading-cancel";

export interface UseImportStartGradingParams {
  targetJobId: string;
  startGradingAbort: () => AbortController;
  abortGrading: () => void;
  setGradingSession: (
    session: { id: number; candidates: ImportCandidatePreview[] } | null
  ) => void;
  setGradingStartTime: Dispatch<SetStateAction<number | null>>;
  startFakeProgressTimers: (candidates: ImportCandidatePreview[]) => void;
  setGradingProgressMap: Dispatch<
    SetStateAction<Record<string, ImportGradingProgress>>
  >;
  setIsGrading: Dispatch<SetStateAction<boolean>>;
  setIsBackgroundProcessing: Dispatch<SetStateAction<boolean>>;
  setGradingSucceeded: Dispatch<SetStateAction<boolean>>;
  setTotalGraded: Dispatch<SetStateAction<number>>;
  subscribeToGradingProcess: (
    processId: string,
    candidates: ImportCandidatePreview[]
  ) => void;
}

export function useImportStartGrading({
  targetJobId,
  startGradingAbort,
  setGradingSession,
  setGradingStartTime,
  startFakeProgressTimers,
  setGradingProgressMap,
  setIsGrading,
  setIsBackgroundProcessing,
  setGradingSucceeded,
  setTotalGraded,
  subscribeToGradingProcess,
}: UseImportStartGradingParams) {
  return useCallback(
    async (candidates: ImportCandidatePreview[]) => {
      setGradingStartTime(Date.now());
      setGradingSession({ id: Date.now(), candidates });
      setGradingSucceeded(false);
      startFakeProgressTimers(candidates);

      const controller = startGradingAbort();
      const signal = controller.signal;

      setIsGrading(true);
      setTotalGraded(0);

      const initialMap: Record<string, ImportGradingProgress> = {};
      for (const c of candidates) {
        initialMap[c._id] = { progress: 50, done: false };
      }
      setGradingProgressMap(initialMap);

      const batchCandidates = candidates.map((c) => ({
        applicationId: c._id,
        cvContent: c.resumeParsedData,
        fileUrl: c.resume || undefined,
      }));

      await gradeImportedCandidatesBatch(
        targetJobId,
        batchCandidates,
        signal
      ).then(
        ({ processId }) => {
          subscribeToGradingProcess(processId, candidates);
        },
        (error) => {
          if (signal.aborted || isGradingAbortError(error)) {
            return;
          }
          setIsGrading(false);
          setIsBackgroundProcessing(false);
          notify.error("Grading failed to start on the server.");
        }
      );
    },
    [
      targetJobId,
      subscribeToGradingProcess,
      startGradingAbort,
      setGradingSession,
      setGradingStartTime,
      startFakeProgressTimers,
      setGradingProgressMap,
      setIsGrading,
      setIsBackgroundProcessing,
      setGradingSucceeded,
      setTotalGraded,
    ]
  );
}
