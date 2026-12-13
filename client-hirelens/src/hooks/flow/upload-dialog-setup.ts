import { useCallback, useRef, useState } from "react";
import { useBackgroundProcessingContext } from "@/contexts/background-processing-context";
import { useTrackerElapsedLabel } from "@/hooks/device/use-view";
import { useUserData } from "@/hooks/query/use-user";
import { timeTracker } from "@/utils/format/date-time";
import type { ClientParserFlow } from "@/utils/validate/guards";
import {
  canShowParsingEngineSelector,
  isSourcingOptionSelected,
} from "@/utils/validate/guards";
import { useUploadBatchConcurrency } from "./upload-batch-concurrency";
import { SOURCED_FROM_ERROR_MESSAGE } from "./upload-dialog-close";
import { useUploadDialog } from "./upload-dialog-state";
import {
  useEnsureSourcedFromSelected,
  useFailedAndDuplicateCounts,
  useGradedCount,
  useSortedResumes,
} from "./upload-pipeline";

function useUploadDialogStaticSetup() {
  const [isClosing, setIsClosing] = useState(false);
  const actionButtonsRef = useRef<HTMLDivElement>(null);
  const [shouldMaintainScrollPosition, setShouldMaintainScrollPosition] =
    useState(false);

  const [parserFlow, setParserFlow] = useState<ClientParserFlow>("pratham");

  const userQuery = useUserData();
  const userEmail = userQuery.data?.email;
  const showParsingEngine = canShowParsingEngineSelector(userEmail);
  const { clearBackgroundTasks } = useBackgroundProcessingContext();

  return {
    isClosing,
    setIsClosing,
    actionButtonsRef,
    shouldMaintainScrollPosition,
    setShouldMaintainScrollPosition,
    parserFlow,
    setParserFlow,
    showParsingEngine,
    clearBackgroundTasks,
  };
}

export function useUploadDialogControllerSetup() {
  const [sourcedFromError, setSourcedFromError] = useState("");

  const staticSetup = useUploadDialogStaticSetup();
  const {
    isClosing,
    setIsClosing,
    actionButtonsRef,
    shouldMaintainScrollPosition,
    setShouldMaintainScrollPosition,
    parserFlow,
    setParserFlow,
    showParsingEngine,
    clearBackgroundTasks,
  } = staticSetup;

  const uploadState = useUploadDialog();
  const {
    uploadedResumes,
    setUploadedResumes,
    uploadCvResponses,
    setUploadCvResponses,
    uploadProgress,
    setUploadProgress,
    isUploadingCv,
    setIsUploadingCv,
    isGrading,
    setIsGrading,
    isBulkUploadTriggered,
    setIsBulkUploadTriggered,
    isSuccess,
    setIsSuccess,
    gradingProgressMap,
    setGradingProgressMap,
    stageOfBulkUpload,
    sourcedFrom,
    setSourcedFrom,
    selectedReasons,
    handleCloseUploadPopup,
    pipelineProgress,
    setPipelineProgress,
    setIsBackgroundProcessing,
  } = uploadState;

  const elapsedTime = useTrackerElapsedLabel({
    isActive: isUploadingCv || isGrading,
    getTotalTime: () => timeTracker.getTotalTime(),
    formatTime: (ms) => timeTracker.formatTime(ms),
  });

  const concurrency = useUploadBatchConcurrency({
    setIsGrading,
    setIsBulkUploadTriggered,
    setUploadProgress,
  });

  const { failedResumes, duplicateCount } = useFailedAndDuplicateCounts(
    uploadedResumes,
    uploadCvResponses
  );
  const sortedResumes = useSortedResumes(uploadedResumes, uploadCvResponses);
  const gradedCount = useGradedCount(uploadedResumes, gradingProgressMap);
  const totalForGrading = uploadedResumes.length;

  const ensureSourcedFromSelected = useEnsureSourcedFromSelected({
    sourcedFrom,
    setSourcedFromError,
    actionButtonsRef,
    isSourcingOptionSelected,
    errorMessage: SOURCED_FROM_ERROR_MESSAGE,
  });

  const handleSourcedFromChange = useCallback(
    (source: string) => {
      setSourcedFrom(source);
      setSourcedFromError("");
    },
    [setSourcedFrom]
  );

  return {
    isClosing,
    setIsClosing,
    actionButtonsRef,
    shouldMaintainScrollPosition,
    setShouldMaintainScrollPosition,
    parserFlow,
    setParserFlow,
    showParsingEngine,
    sourcedFromError,
    setSourcedFromError,
    clearBackgroundTasks,
    uploadState: {
      uploadedResumes,
      setUploadedResumes,
      uploadCvResponses,
      setUploadCvResponses,
      uploadProgress,
      setUploadProgress,
      isUploadingCv,
      setIsUploadingCv,
      isGrading,
      setIsGrading,
      isBulkUploadTriggered,
      setIsBulkUploadTriggered,
      isSuccess,
      setIsSuccess,
      gradingProgressMap,
      setGradingProgressMap,
      stageOfBulkUpload,
      sourcedFrom,
      selectedReasons,
      handleCloseUploadPopup,
      pipelineProgress,
      setPipelineProgress,
      setIsBackgroundProcessing,
    },
    elapsedTime,
    concurrency,
    failedResumes,
    duplicateCount,
    sortedResumes,
    gradedCount,
    totalForGrading,
    ensureSourcedFromSelected,
    handleSourcedFromChange,
  };
}

export type UploadDialogControllerSetup = ReturnType<
  typeof useUploadDialogControllerSetup
>;
