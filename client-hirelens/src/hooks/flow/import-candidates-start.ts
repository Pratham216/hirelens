import { useCallback } from "react";
import { bulkImportCandidates } from "@/services/job-more-details/candidate-import.service";
import { notify } from "@/services/notify";
import type {
  ImportCandidatePreview,
  SkippedCandidatePreview,
} from "@/types/job-more-details";

export interface RunImportGradingParams {
  targetJobId: string;
  selectedJobIds: string[];
  isImporting: boolean;
  setIsImporting: (value: boolean) => void;
  setCandidates: React.Dispatch<React.SetStateAction<ImportCandidatePreview[]>>;
  setSkippedCandidates: React.Dispatch<
    React.SetStateAction<SkippedCandidatePreview[]>
  >;
  setImportCount: React.Dispatch<React.SetStateAction<number>>;
  setSkippedCount: React.Dispatch<React.SetStateAction<number>>;
  setImportedApplicationIds: React.Dispatch<React.SetStateAction<string[]>>;
  setPhase: React.Dispatch<React.SetStateAction<"select" | "grading">>;
  startGrading: (candidates: ImportCandidatePreview[]) => Promise<void>;
}

export function useImportCandidatesStartGrading({
  targetJobId,
  selectedJobIds,
  isImporting,
  setIsImporting,
  setCandidates,
  setSkippedCandidates,
  setImportCount,
  setSkippedCount,
  setImportedApplicationIds,
  setPhase,
  startGrading,
}: RunImportGradingParams) {
  return useCallback(async () => {
    if (selectedJobIds.length === 0 || isImporting) {
      return;
    }

    setIsImporting(true);
    await bulkImportCandidates(targetJobId, selectedJobIds).then(
      async (result) => {
        if (result.count === 0) {
          notify.success(result.message);
          setIsImporting(false);
          return;
        }

        setCandidates(result.candidates);
        setSkippedCandidates(result.skippedCandidates ?? []);
        setImportCount(result.count);
        setSkippedCount(result.skipped);
        setImportedApplicationIds(
          result.candidates.map((candidate) => candidate._id)
        );
        setPhase("grading");

        await startGrading(result.candidates);
        setIsImporting(false);
      },
      () => {
        notify.error("Import failed. Please try again.");
        setIsImporting(false);
      }
    );
  }, [
    selectedJobIds,
    isImporting,
    targetJobId,
    startGrading,
    setPhase,
    setIsImporting,
    setCandidates,
    setSkippedCandidates,
    setImportCount,
    setSkippedCount,
    setImportedApplicationIds,
  ]);
}
