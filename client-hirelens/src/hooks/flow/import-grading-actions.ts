import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useElapsedTimeLabel } from "@/hooks/device/use-view";
import { paths } from "@/routes/route-paths";
import type {
  ImportCandidatePreview,
  SkippedCandidatePreview,
} from "@/types/job-more-details";
import { showImportProcessingToast } from "../../utils/error/processing-toasts";
import { useImportCancelCleanup } from "./import-cancel-grading";
import { useImportCandidatesReset } from "./import-candidates-reset";
import { useImportCandidatesStartGrading } from "./import-candidates-start";
import { useImportDialog } from "./import-grading-dialog";

export interface UseImportGradingActionsParams {
  targetJobId: string;
  onImportDone: () => void;
  onClose: () => void;
  open: boolean;
  resetFilters: () => void;
  selectedJobIds: string[];
  selectedJobTitle: string;
  phase: "select" | "grading";
  setPhase: React.Dispatch<React.SetStateAction<"select" | "grading">>;
}

export function useImportGradingActions(params: UseImportGradingActionsParams) {
  const navigate = useNavigate();
  const [isImporting, setIsImporting] = useState(false);
  const [candidates, setCandidates] = useState<ImportCandidatePreview[]>([]);
  const [skippedCandidates, setSkippedCandidates] = useState<
    SkippedCandidatePreview[]
  >([]);
  const [importCount, setImportCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const [importedApplicationIds, setImportedApplicationIds] = useState<
    string[]
  >([]);

  const importDialog = useImportDialog(params.targetJobId, (durationMs) => {
    showImportProcessingToast(
      importCount,
      params.selectedJobTitle,
      skippedCount,
      params.targetJobId,
      (jobId) => navigate(paths.jobDetailPage(jobId)),
      durationMs
    );
    params.onImportDone();
  });

  useImportCandidatesReset({
    open: params.open,
    isBackgroundProcessing: importDialog.isBackgroundProcessing,
    isGrading: importDialog.isGrading,
    resetState: importDialog.resetState,
    resetFilters: params.resetFilters,
    setPhase: params.setPhase,
    setCandidates,
    setSkippedCandidates,
    setImportCount,
    setSkippedCount,
    setImportedApplicationIds,
  });

  const handleImportClick = useImportCandidatesStartGrading({
    targetJobId: params.targetJobId,
    selectedJobIds: params.selectedJobIds,
    isImporting,
    setIsImporting,
    setCandidates,
    setSkippedCandidates,
    setImportCount,
    setSkippedCount,
    setImportedApplicationIds,
    setPhase: params.setPhase,
    startGrading: importDialog.startGrading,
  });

  const handleClose = useCallback(() => {
    if (importDialog.isGrading && !importDialog.isBackgroundProcessing) {
      return;
    }
    params.onClose();
  }, [importDialog.isGrading, importDialog.isBackgroundProcessing, params]);

  const handleContinueInBackground = useCallback(() => {
    importDialog.handleContinueBackground();
    params.onImportDone();
    params.onClose();
  }, [importDialog, params]);

  const { handleCancelGrading } = useImportCancelCleanup({
    targetJobId: params.targetJobId,
    onImportDone: params.onImportDone,
    onClose: params.onClose,
    resetState: importDialog.resetState,
    setPhase: params.setPhase,
    setCandidates,
    setSkippedCandidates,
    setImportCount,
    setSkippedCount,
    importedApplicationIds,
    setImportedApplicationIds,
    handleCancel: importDialog.handleCancel,
  });

  const elapsedTime = useElapsedTimeLabel(importDialog.isGrading);

  return {
    phase: params.phase,
    isImporting,
    candidates,
    skippedCandidates,
    importCount,
    skippedCount,
    gradingProgressMap: importDialog.gradingProgressMap,
    isGrading: importDialog.isGrading,
    isBackgroundProcessing: importDialog.isBackgroundProcessing,
    totalGraded: importDialog.totalGraded,
    isCancelling: importDialog.isCancelling,
    gradingSucceeded: importDialog.gradingSucceeded,
    elapsedTime,
    handleImportClick,
    handleClose,
    handleContinueInBackground,
    handleCancelGrading,
  };
}
