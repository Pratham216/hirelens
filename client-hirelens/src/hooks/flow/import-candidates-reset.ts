import { useRef } from "react";

export interface UseImportGradingResetParams {
  open: boolean;
  isBackgroundProcessing: boolean;
  isGrading: boolean;
  resetState: (full?: boolean) => void;
  resetFilters: () => void;
  setPhase: React.Dispatch<React.SetStateAction<"select" | "grading">>;
  setCandidates: React.Dispatch<
    React.SetStateAction<
      import("@/types/job-more-details").ImportCandidatePreview[]
    >
  >;
  setSkippedCandidates: React.Dispatch<
    React.SetStateAction<
      import("@/types/job-more-details").SkippedCandidatePreview[]
    >
  >;
  setImportCount: React.Dispatch<React.SetStateAction<number>>;
  setSkippedCount: React.Dispatch<React.SetStateAction<number>>;
  setImportedApplicationIds: React.Dispatch<React.SetStateAction<string[]>>;
}

export function useImportCandidatesReset({
  open,
  isBackgroundProcessing,
  isGrading,
  resetState,
  resetFilters,
  setPhase,
  setCandidates,
  setSkippedCandidates,
  setImportCount,
  setSkippedCount,
  setImportedApplicationIds,
}: UseImportGradingResetParams) {
  const wasOpenRef = useRef(open);

  if (open !== wasOpenRef.current) {
    const justClosed =
      !open && wasOpenRef.current && !isBackgroundProcessing && !isGrading;
    wasOpenRef.current = open;
    if (justClosed) {
      setPhase("select");
      setCandidates([]);
      setSkippedCandidates([]);
      setImportCount(0);
      setSkippedCount(0);
      setImportedApplicationIds([]);
      resetState(true);
      resetFilters();
    }
  }
}
