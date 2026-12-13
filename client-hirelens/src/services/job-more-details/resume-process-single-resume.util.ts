import type React from "react";
import type { ResumeBatchDuplicateTracker } from "@/services/job-more-details/resume-batch-duplicate-tracker.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import { setAnalysisCompleteProgress } from "@/services/job-more-details/resume-set-analysis-complete-progress.util";
import { uploadCvForFile } from "@/services/job-more-details/resume-upload-cv-for-file.util";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";
import { timeTracker } from "@/utils/format/date-time";

export async function processSingleResume(
  ctx: ResumeServiceContext,
  file: File,
  options: {
    responseTracker: UploadCvResponses;
    updateResponse: (
      fileName: string,
      response: UploadCvResponses[string]
    ) => void;
    setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
    setUploadCvResponses: React.Dispatch<
      React.SetStateAction<UploadCvResponses>
    >;
    setGradingProgressMap?: React.Dispatch<
      React.SetStateAction<GradingProgressMap>
    >;
    setPipelineProgress?: React.Dispatch<
      React.SetStateAction<Record<string, string>>
    >;
    parserFlow?: "whitetable" | "pratham";
    onFileOutcome?: (outcome: {
      fileName: string;
      success: boolean;
      message: string;
      dismissFirst: boolean;
      silent: boolean;
    }) => void;
    batchTracker?: ResumeBatchDuplicateTracker;
    batchFileKey?: string;
  }
): Promise<{
  file: File;
  success: boolean;
  response?: UploadCvResponses[string];
}> {
  const {
    responseTracker,
    updateResponse,
    setUploadProgress,
    setUploadCvResponses,
    setGradingProgressMap,
    setPipelineProgress,
  } = options;

  const fileTimerId = timeTracker.startTimer(`pipeline-${file.name}`);

  if (setPipelineProgress) {
    setPipelineProgress((prev) => ({ ...prev, [file.name]: "analyzing" }));
  }

  return await uploadCvForFile(
    ctx,
    file,
    setUploadProgress,
    setUploadCvResponses,
    responseTracker,
    50,
    setGradingProgressMap,
    options.parserFlow,
    options.onFileOutcome,
    options.batchTracker,
    options.batchFileKey
  ).then(
    (response) => {
      if (response) {
        updateResponse(file.name, response);
      }

      if (!response?.success) {
        if (setPipelineProgress) {
          setPipelineProgress((prev) => ({ ...prev, [file.name]: "failed" }));
        }
        timeTracker.endTimer(fileTimerId);
        return { file, success: false };
      }

      if (setPipelineProgress) {
        setPipelineProgress((prev) => ({
          ...prev,
          [file.name]: "analysis_complete",
        }));
      }
      if (setGradingProgressMap) {
        setAnalysisCompleteProgress(file.name, setGradingProgressMap);
      }

      timeTracker.endTimer(fileTimerId);
      return { file, success: true, response };
    },
    () => {
      if (setPipelineProgress) {
        setPipelineProgress((prev) => ({ ...prev, [file.name]: "failed" }));
      }
      timeTracker.endTimer(fileTimerId);
      return { file, success: false };
    }
  );
}
