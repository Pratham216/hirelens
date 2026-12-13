import type React from "react";
import { useMemo } from "react";
import { ResumeService } from "@/services/job-more-details/resume-service";
import { useUploadDialogPipelineBundle } from "./upload-dialog-bundle";
import {
  useSaveFailedResumesCallback,
  useUploadDialogClose,
} from "./upload-dialog-close";
import { useUploadDialogControllerSetup } from "./upload-dialog-setup";

export interface UseUploadDialogControllerParams {
  jobId: string;
  jobTitle: string;
  onClose: (event: React.SyntheticEvent, reason: string) => void;
  fetchJobDetails: () => Promise<void>;
  isOpen: boolean;
  onOpenUploadDialog: () => void;
  initialFiles: File[];
}

export function useUploadDialogController({
  jobId,
  jobTitle,
  onClose,
  fetchJobDetails,
  isOpen,
  onOpenUploadDialog,
  initialFiles,
}: UseUploadDialogControllerParams) {
  const setup = useUploadDialogControllerSetup();
  const resumeService = useMemo(() => new ResumeService(jobId), [jobId]);

  const handleSaveFailedResumes = useSaveFailedResumesCallback({
    jobId,
    jobTitle,
    failedResumes: setup.failedResumes,
    uploadCvResponses: setup.uploadState.uploadCvResponses,
  });

  const closeHandlers = useUploadDialogClose({
    isUploadingCv: setup.uploadState.isUploadingCv,
    isGrading: setup.uploadState.isGrading,
    isBulkUploadTriggered: setup.uploadState.isBulkUploadTriggered,
    isClosing: setup.isClosing,
    setIsClosing: setup.setIsClosing,
    setSourcedFromError: setup.setSourcedFromError,
    handleCloseUploadPopup: setup.uploadState.handleCloseUploadPopup,
    onClose,
    setIsBackgroundProcessing: setup.uploadState.setIsBackgroundProcessing,
    handleSaveFailedResumes,
  });

  const pipelineBundle = useUploadDialogPipelineBundle({
    jobId,
    jobTitle,
    onClose,
    fetchJobDetails,
    isOpen,
    initialFiles,
    duplicateCount: setup.duplicateCount,
    resumeService,
    showParsingEngine: setup.showParsingEngine,
    parserFlow: setup.parserFlow,
    isClosing: setup.isClosing,
    actionButtonsRef: setup.actionButtonsRef,
    shouldMaintainScrollPosition: setup.shouldMaintainScrollPosition,
    setShouldMaintainScrollPosition: setup.setShouldMaintainScrollPosition,
    concurrency: setup.concurrency,
    closeHandlers,
    ensureSourcedFromSelected: setup.ensureSourcedFromSelected,
    handleSaveFailedResumes,
    clearBackgroundTasks: setup.clearBackgroundTasks,
    uploadState: setup.uploadState,
  });

  return {
    actionButtonsRef: setup.actionButtonsRef,
    duplicateCount: setup.duplicateCount,
    elapsedTime: setup.elapsedTime,
    gradedCount: setup.gradedCount,
    gradingProgressMap: setup.uploadState.gradingProgressMap,
    handleCancelGrading: pipelineBundle.handleCancelGrading,
    handleClose: closeHandlers.handleClose,
    handleCloseUploadPopup: setup.uploadState.handleCloseUploadPopup,
    handleSourcedFromChange: setup.handleSourcedFromChange,
    isBulkUploadTriggered: setup.uploadState.isBulkUploadTriggered,
    isCancelling: pipelineBundle.isCancelling,
    isGrading: setup.uploadState.isGrading,
    isSuccess: setup.uploadState.isSuccess,
    isUploadingCv: setup.uploadState.isUploadingCv,
    onOpenUploadDialog,
    parserFlow: setup.parserFlow,
    pipelineHandlers: pipelineBundle.pipelineHandlers,
    pipelineProgress: setup.uploadState.pipelineProgress,
    resumeService,
    setGradingProgressMap: setup.uploadState.setGradingProgressMap,
    setParserFlow: setup.setParserFlow,
    setUploadedResumes: setup.uploadState.setUploadedResumes,
    setUploadCvResponses: setup.uploadState.setUploadCvResponses,
    setUploadProgress: setup.uploadState.setUploadProgress,
    showParsingEngine: setup.showParsingEngine,
    sortedResumes: setup.sortedResumes,
    sourcedFrom: setup.uploadState.sourcedFrom,
    sourcedFromError: setup.sourcedFromError,
    totalForGrading: setup.totalForGrading,
    uploadCvResponses: setup.uploadState.uploadCvResponses,
    uploadedResumes: setup.uploadState.uploadedResumes,
    uploadProgress: setup.uploadState.uploadProgress,
    onClose,
  };
}
