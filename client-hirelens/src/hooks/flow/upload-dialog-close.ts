import type React from "react";
import { useCallback } from "react";
import { useTimeout } from "usehooks-ts";
import { notify } from "@/services/notify";
import { saveFailedResumes } from "@/store/stores/failed-resumes-store";
import { timeTracker } from "@/utils/format/date-time";
import { saveFailedResumesForRetry } from "@/utils/validate/checks";
import type { useUploadDialog } from "./upload-dialog-state";

export interface SaveFailedResumesParams {
  jobId: string;
  jobTitle: string;
  failedResumes: File[];
  uploadCvResponses: ReturnType<typeof useUploadDialog>["uploadCvResponses"];
}

export function useSaveFailedResumesCallback({
  jobId,
  jobTitle,
  failedResumes,
  uploadCvResponses,
}: SaveFailedResumesParams) {
  return useCallback(
    async (filesToSave?: File[]) => {
      const candidates = filesToSave || failedResumes;
      await saveFailedResumesForRetry({
        jobId,
        jobTitle,
        candidates,
        uploadCvResponses,
        storage: { saveFailedResumes },
      });
    },
    [failedResumes, uploadCvResponses, jobId, jobTitle]
  );
}

export function useUploadDialogClose(params: {
  isUploadingCv: boolean;
  isGrading: boolean;
  isBulkUploadTriggered: boolean;
  isClosing: boolean;
  setIsClosing: (value: boolean) => void;
  setSourcedFromError: (value: string) => void;
  handleCloseUploadPopup: () => void;
  onClose: (event: React.SyntheticEvent, reason: string) => void;
  setIsBackgroundProcessing: (value: boolean) => void;
  handleSaveFailedResumes: (files?: File[]) => Promise<void>;
}) {
  const {
    isUploadingCv,
    isGrading,
    isBulkUploadTriggered,
    isClosing,
    setIsClosing,
    setSourcedFromError,
    handleCloseUploadPopup,
    onClose,
    setIsBackgroundProcessing,
    handleSaveFailedResumes,
  } = params;

  const handleBackgroundProcessing = useCallback(() => {
    setIsBackgroundProcessing(true);
    timeTracker.startTimer("background");

    notify.success(
      "Processing continues in background. Changes will appear automatically."
    );
  }, [setIsBackgroundProcessing]);

  useTimeout(
    () => {
      setIsClosing(false);
    },
    isClosing ? 100 : null
  );

  const handleClose = useCallback(async () => {
    if (isClosing) {
      return;
    }
    setIsClosing(true);

    const isProcessing = isUploadingCv || isGrading || isBulkUploadTriggered;

    if (isProcessing) {
      handleBackgroundProcessing();
      await handleSaveFailedResumes();
    }

    setSourcedFromError("");
    handleCloseUploadPopup();
    onClose({} as React.SyntheticEvent, "close");
  }, [
    isUploadingCv,
    isGrading,
    isBulkUploadTriggered,
    handleCloseUploadPopup,
    onClose,
    handleBackgroundProcessing,
    handleSaveFailedResumes,
    isClosing,
    setIsClosing,
    setSourcedFromError,
  ]);

  return { handleClose, handleBackgroundProcessing };
}

export const SOURCED_FROM_ERROR_MESSAGE =
  "Please select a sourcing option before continuing.";
