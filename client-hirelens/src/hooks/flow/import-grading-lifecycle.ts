import type { Dispatch, SetStateAction } from "react";
import type { ImportCandidatePreview } from "@/types/job-more-details";
import {
  type ImportGradingProgress,
  useImportGradingCancel,
  useImportGradingReset,
} from "./import-grading-cancel";
import { useImportStartGrading } from "./import-grading-start";

export interface UseImportGradingLifecycleParams {
  targetJobId: string;
  isBackgroundProcessing: boolean;
  activeProcessId: string | null;
  startGradingAbort: () => AbortController;
  abortGrading: () => void;
  setGradingSession: (
    session: { id: number; candidates: ImportCandidatePreview[] } | null
  ) => void;
  setGradingStartTime: Dispatch<SetStateAction<number | null>>;
  clearTaskPoll: () => void;
  clearFakeProgressTimers: () => void;
  startFakeProgressTimers: (candidates: ImportCandidatePreview[]) => void;
  setGradingProgressMap: Dispatch<
    SetStateAction<Record<string, ImportGradingProgress>>
  >;
  setIsGrading: Dispatch<SetStateAction<boolean>>;
  setIsBackgroundProcessing: Dispatch<SetStateAction<boolean>>;
  setIsCancelling: Dispatch<SetStateAction<boolean>>;
  setGradingSucceeded: Dispatch<SetStateAction<boolean>>;
  setTotalGraded: Dispatch<SetStateAction<number>>;
  subscribeToGradingProcess: (
    processId: string,
    candidates: ImportCandidatePreview[]
  ) => void;
}

export function useImportGradingLifecycle(
  params: UseImportGradingLifecycleParams
) {
  const resetState = useImportGradingReset(params);
  const startGrading = useImportStartGrading(params);
  const { handleCancel, handleContinueBackground } =
    useImportGradingCancel(params);

  return {
    resetState,
    startGrading,
    handleCancel,
    handleContinueBackground,
  };
}
