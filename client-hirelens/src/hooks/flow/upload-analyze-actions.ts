import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { UploadPipelineHandlersParams } from "@/components/overlays/upload-dialog-pipeline-types";
import { showNoResumesLeftToAnalyze } from "@/utils/error/processing-toasts-pipeline";
import {
  getResumesToAnalyze,
  scrollUploadActionButtons,
} from "@/utils/file/upload";
import { timeTracker } from "@/utils/format/date-time";

interface UseUploadAnalyzeActionsParams extends UploadPipelineHandlersParams {
  runAnalyzePipeline: (resumesToProcess: File[]) => Promise<void>;
}

export function useUploadAnalyzeActions({
  job,
  upload,
  flow,
  actionButtonsRef,
  setShouldMaintainScrollPosition,
  setters,
  callbacks,
  requestAutoClose,
  runAnalyzePipeline,
}: UseUploadAnalyzeActionsParams) {
  const navigate = useNavigate();

  const handleNoResumesLeftToAnalyze = useCallback(() => {
    showNoResumesLeftToAnalyze({
      duplicateCount: upload.duplicateCount,
      jobId: job.jobId,
      jobTitle: job.jobTitle,
      resumeCount: upload.uploadedResumes.length,
      clearBackgroundTasks: callbacks.clearBackgroundTasks,
      navigate,
    });
    requestAutoClose();
  }, [
    upload.duplicateCount,
    callbacks.clearBackgroundTasks,
    job.jobId,
    job.jobTitle,
    upload.uploadedResumes.length,
    navigate,
    requestAutoClose,
  ]);

  const handleAnalyzeAndGradeClick = useCallback(async () => {
    if (!callbacks.ensureSourcedFromSelected()) {
      return;
    }

    const resumesToProcess = getResumesToAnalyze(
      upload.uploadedResumes,
      upload.uploadCvResponses
    );

    if (resumesToProcess.length === 0) {
      handleNoResumesLeftToAnalyze();
      return;
    }

    setters.setIsBulkUploadTriggered(true);

    const totalTimerId = startTotalTimerIfIdle(
      flow.isGrading,
      setters.setIsSuccess
    );

    setters.setIsUploadingCv(true);
    setters.setIsBulkUploadTriggered(true);
    scrollUploadActionButtons(actionButtonsRef, () =>
      setShouldMaintainScrollPosition(true)
    );

    await runAnalyzePipeline(resumesToProcess).then(
      () => {
        endTimerIfStarted(totalTimerId);
      },
      () => {
        setters.setIsUploadingCv(false);
        setters.setIsBulkUploadTriggered(false);
        endTimerIfStarted(totalTimerId);
      }
    );
  }, [
    callbacks.ensureSourcedFromSelected,
    upload.uploadedResumes,
    upload.uploadCvResponses,
    setters.setIsBulkUploadTriggered,
    flow.isGrading,
    setters.setIsSuccess,
    setters.setIsUploadingCv,
    actionButtonsRef,
    setShouldMaintainScrollPosition,
    runAnalyzePipeline,
    handleNoResumesLeftToAnalyze,
  ]);

  return { handleAnalyzeAndGradeClick };
}

function startTotalTimerIfIdle(
  isGrading: boolean,
  setIsSuccess: (value: boolean) => void
): string | undefined {
  if (isGrading) {
    return undefined;
  }
  setIsSuccess(false);
  timeTracker.resetTimers();
  return timeTracker.startTimer("total");
}

function endTimerIfStarted(totalTimerId: string | undefined): void {
  if (totalTimerId) {
    timeTracker.endTimer(totalTimerId);
  }
}
