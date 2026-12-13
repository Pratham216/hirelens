import type React from "react";
import { useCallback, useState } from "react";
import { useTimeout } from "usehooks-ts";
import type { ResumeService } from "@/services/job-more-details/resume-service";
import { useCancelGrading } from "./import-cancel-grading";
import type { useUploadBatchConcurrency } from "./upload-batch-concurrency";
import type { useUploadDialogClose } from "./upload-dialog-close";
import { useUploadDialogEffects } from "./upload-dialog-effects";
import type { UploadDialogControllerSetup } from "./upload-dialog-setup";
import { useUploadPipelineHandlers } from "./upload-pipeline-runner";

export interface UseUploadDialogPipelineBundleParams {
  jobId: string;
  jobTitle: string;
  onClose: (event: React.SyntheticEvent, reason: string) => void;
  fetchJobDetails: () => Promise<void>;
  isOpen: boolean;
  initialFiles: File[];
  duplicateCount: number;
  resumeService: ResumeService;
  showParsingEngine: boolean;
  parserFlow: import("@/utils/validate/guards").ClientParserFlow;
  isClosing: boolean;
  actionButtonsRef: React.RefObject<HTMLDivElement | null>;
  shouldMaintainScrollPosition: boolean;
  setShouldMaintainScrollPosition: (value: boolean) => void;
  concurrency: ReturnType<typeof useUploadBatchConcurrency>;
  closeHandlers: ReturnType<typeof useUploadDialogClose>;
  ensureSourcedFromSelected: () => boolean;
  handleSaveFailedResumes: (files?: File[]) => Promise<void>;
  clearBackgroundTasks: (jobId?: string) => void;
  uploadState: UploadDialogControllerSetup["uploadState"];
}

export function useUploadDialogPipelineBundle({
  jobId,
  jobTitle,
  onClose,
  fetchJobDetails,
  isOpen,
  initialFiles,
  duplicateCount,
  resumeService,
  showParsingEngine,
  parserFlow,
  isClosing,
  actionButtonsRef,
  shouldMaintainScrollPosition,
  setShouldMaintainScrollPosition,
  concurrency,
  closeHandlers,
  ensureSourcedFromSelected,
  handleSaveFailedResumes,
  clearBackgroundTasks,
  uploadState,
}: UseUploadDialogPipelineBundleParams) {
  const [autoCloseRequest, setAutoCloseRequest] = useState(0);
  const requestAutoClose = useCallback(() => {
    setAutoCloseRequest((count) => count + 1);
  }, []);

  useTimeout(
    () => {
      if (!isClosing && concurrency.activeBatches === 0) {
        closeHandlers.handleClose();
      }
    },
    autoCloseRequest === 0 || isClosing || concurrency.activeBatches !== 0
      ? null
      : 2000
  );

  const pipelineHandlers = useUploadPipelineHandlers({
    job: { jobId, jobTitle },
    resumeService,
    upload: {
      uploadedResumes: uploadState.uploadedResumes,
      uploadCvResponses: uploadState.uploadCvResponses,
      duplicateCount,
    },
    flow: {
      showParsingEngine,
      parserFlow,
      stageOfBulkUpload: uploadState.stageOfBulkUpload,
      sourcedFrom: uploadState.sourcedFrom,
      selectedReasons: uploadState.selectedReasons,
      isGrading: uploadState.isGrading,
    },
    live: {
      isClosing,
      activeBatches: concurrency.activeBatches,
    },
    actionButtonsRef,
    setShouldMaintainScrollPosition,
    requestAutoClose,
    setters: {
      setIsUploadingCv: uploadState.setIsUploadingCv,
      setIsBulkUploadTriggered: uploadState.setIsBulkUploadTriggered,
      setIsGrading: uploadState.setIsGrading,
      setIsSuccess: uploadState.setIsSuccess,
      setUploadCvResponses: uploadState.setUploadCvResponses,
      setGradingProgressMap: uploadState.setGradingProgressMap,
      setPipelineProgress: uploadState.setPipelineProgress,
      safeSetIsGrading: concurrency.safeSetIsGrading,
      safeSetIsBulkUploadTriggered: concurrency.safeSetIsBulkUploadTriggered,
      safeSetUploadProgress: concurrency.safeSetUploadProgress,
    },
    callbacks: {
      fetchJobDetails,
      handleCloseUploadPopup: uploadState.handleCloseUploadPopup,
      handleClose: closeHandlers.handleClose,
      onClose,
      clearBackgroundTasks,
      ensureSourcedFromSelected,
      handleSaveFailedResumes,
    },
  });

  useUploadDialogEffects({
    isOpen,
    initialFiles,
    jobId,
    isUploadingCv: uploadState.isUploadingCv,
    isGrading: uploadState.isGrading,
    actionButtonsRef,
    shouldMaintainScrollPosition,
    setShouldMaintainScrollPosition,
    setUploadedResumes: uploadState.setUploadedResumes,
    setUploadProgress: uploadState.setUploadProgress,
    setUploadCvResponses: uploadState.setUploadCvResponses,
    setIsSuccess: uploadState.setIsSuccess,
  });

  const { handleCancelGrading, isCancelling } = useCancelGrading({
    jobId,
    resumeService,
    setIsUploadingCv: uploadState.setIsUploadingCv,
    setIsGrading: uploadState.setIsGrading,
    setIsBulkUploadTriggered: uploadState.setIsBulkUploadTriggered,
    onClose,
    handleCloseUploadPopup: uploadState.handleCloseUploadPopup,
    setUploadedResumes: uploadState.setUploadedResumes,
    setUploadProgress: uploadState.setUploadProgress,
    setUploadCvResponses: uploadState.setUploadCvResponses,
    setGradingProgressMap: uploadState.setGradingProgressMap,
  });

  return { pipelineHandlers, handleCancelGrading, isCancelling };
}
