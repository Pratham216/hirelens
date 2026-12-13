import { UPLOADED_SOURCE } from "@/constants/sourcing-options.constants";
import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import { captureError } from "@/services/analytics";
import { cancelProcessingGeneric } from "@/services/job-more-details/cancel-processing.service";
import { notify } from "@/services/notify";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";

export const useUploadDialog = () => {
  const [uploadedResumes, setUploadedResumes] = useState<File[]>([]);
  const [uploadCvResponses, setUploadCvResponses] = useState<UploadCvResponses>(
    {}
  );
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({});
  const [pipelinePhase, setPipelinePhase] = useState<
    "idle" | "uploading" | "grading"
  >("idle");
  const isUploadingCv = pipelinePhase === "uploading";
  const isGrading = pipelinePhase === "grading";
  const setIsUploadingCv: Dispatch<SetStateAction<boolean>> = (action) => {
    setPipelinePhase((prev) => {
      const next =
        typeof action === "function"
          ? (action as (prevValue: boolean) => boolean)(prev === "uploading")
          : action;
      if (next) {
        return "uploading";
      }
      return prev === "uploading" ? "idle" : prev;
    });
  };
  const setIsGrading: Dispatch<SetStateAction<boolean>> = (action) => {
    setPipelinePhase((prev) => {
      const next =
        typeof action === "function"
          ? (action as (prevValue: boolean) => boolean)(prev === "grading")
          : action;
      if (next) {
        return "grading";
      }
      return prev === "grading" ? "idle" : prev;
    });
  };
  const [isBulkUploadTriggered, setIsBulkUploadTriggered] =
    useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [gradingProgressMap, setGradingProgressMap] =
    useState<GradingProgressMap>({});
  const [stageOfBulkUpload, setStageOfBulkUpload] = useState<string>(
    HIRING_STAGES.SOURCED
  );
  const [sourcedFrom, setSourcedFrom] = useState<string>(UPLOADED_SOURCE);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [isBackgroundProcessing, setIsBackgroundProcessing] =
    useState<boolean>(false);
  const [pipelineProgress, setPipelineProgress] = useState<
    Record<string, string>
  >({});

  const handleCloseUploadPopup = () => {
    for (const entry of Object.values(gradingProgressMap)) {
      if (entry.intervalId) {
        clearInterval(entry.intervalId);
      }
    }

    setUploadedResumes([]);
    setUploadCvResponses({});
    setUploadProgress({});
    setIsUploadingCv(false);
    setIsSuccess(false);
    setGradingProgressMap({});
    setIsBulkUploadTriggered(false);
    setIsGrading(false);
    setPipelineProgress({});
    setStageOfBulkUpload(HIRING_STAGES.SOURCED);
    setSourcedFrom(UPLOADED_SOURCE);
  };

  const handleCancelProcessing = async () => {
    notify.dismiss();
    notify.loading("Cancelling processing...");

    setIsUploadingCv(false);
    setIsGrading(false);
    setIsBulkUploadTriggered(false);
    for (const entry of Object.values(gradingProgressMap)) {
      if (entry.intervalId) {
        clearInterval(entry.intervalId);
      }
    }
    setGradingProgressMap({});

    await cancelProcessingGeneric().then(
      () => {
        notify.dismiss();
        notify.success("Processing cancelled successfully!");
        handleCloseUploadPopup();
      },
      (error) => {
        captureError(error, { message: "Error cancelling processing:" });
        notify.dismiss();
        handleCloseUploadPopup();
      }
    );
  };

  return {
    uploadedResumes,
    uploadCvResponses,
    uploadProgress,
    isUploadingCv,
    isGrading,
    isBulkUploadTriggered,
    isSuccess,
    gradingProgressMap,
    stageOfBulkUpload,
    sourcedFrom,
    selectedReasons,

    setUploadedResumes,
    setUploadCvResponses,
    setUploadProgress,
    setIsUploadingCv,
    setIsGrading,
    setIsBulkUploadTriggered,
    setIsSuccess,
    setGradingProgressMap,
    setStageOfBulkUpload,
    setSourcedFrom,
    setSelectedReasons,
    setIsBackgroundProcessing,

    isBackgroundProcessing,

    pipelineProgress,
    setPipelineProgress,

    handleCloseUploadPopup,
    handleCancelProcessing,
  };
};
