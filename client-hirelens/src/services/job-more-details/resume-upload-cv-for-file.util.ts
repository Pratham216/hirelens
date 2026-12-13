import type React from "react";
import type { ResumeBatchDuplicateTracker } from "@/services/job-more-details/resume-batch-duplicate-tracker.util";
import { clearPreviousFailure } from "@/services/job-more-details/resume-clear-previous-failure.util";
import { handleFinalError } from "@/services/job-more-details/resume-handle-final-error.util";
import { handleUploadSuccess } from "@/services/job-more-details/resume-handle-upload-success.util";
import { performSingleUploadAttempt } from "@/services/job-more-details/resume-perform-single-upload-attempt.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";
import { timeTracker } from "@/utils/format/date-time";

export async function uploadCvForFile(
  ctx: ResumeServiceContext,
  file: File,
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>,
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>,
  uploadCvResponses?: UploadCvResponses,
  targetProgress?: number,
  setGradingProgressMap?: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >,
  parserFlow?: "whitetable" | "pratham",
  onFileOutcome?: (outcome: {
    fileName: string;
    success: boolean;
    message: string;
    dismissFirst: boolean;
    silent: boolean;
  }) => void,
  batchTracker?: ResumeBatchDuplicateTracker,
  batchFileKey?: string
): Promise<UploadCvResponses[string] | undefined> {
  if (uploadCvResponses?.[file.name]?.success) {
    return uploadCvResponses?.[file.name];
  }

  const MAX_RETRIES = 1;
  clearPreviousFailure(file.name, setUploadCvResponses);

  const fileUploadTimerId = timeTracker.startTimer(`upload-${file.name}`);
  const fileAnalysisTimerId = timeTracker.startTimer(`analysis-${file.name}`);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const result = await performSingleUploadAttempt(ctx, {
      file,
      attempt,
      maxRetries: MAX_RETRIES,
      setUploadProgress,
      setGradingProgressMap,
      parserFlow,
      batchTracker,
      batchFileKey: batchFileKey ?? file.name,
    });

    if (result.success) {
      timeTracker.endTimer(fileUploadTimerId);
      timeTracker.endTimer(fileAnalysisTimerId);
      const response: UploadCvResponses[string] = {
        cvContent: result.cvContent,
        fileUrl: result.s3Url,
        success: true,
        retryCount: attempt,
      };
      handleUploadSuccess({
        file,
        response,
        attempt,
        silent: ctx.silentMode,
        onFileOutcome,
        setUploadProgress,
        setUploadCvResponses,
        targetProgress,
      });
      return response;
    }

    if (!result.shouldRetry || attempt >= MAX_RETRIES) {
      timeTracker.endTimer(fileUploadTimerId);
      timeTracker.endTimer(fileAnalysisTimerId);
      const errorResponse: UploadCvResponses[string] = {
        error: result.error,
        success: false,
        isDuplicate: result.isDuplicate === true,
      };
      handleFinalError({
        file,
        error: result.error,
        isDuplicate: result.isDuplicate === true,
        attempts: attempt,
        silent: ctx.silentMode,
        onFileOutcome,
        setUploadCvResponses,
        setUploadProgress,
      });
      return errorResponse;
    }
  }
}
