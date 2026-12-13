import type React from "react";
import { captureError } from "@/services/analytics";
import type { ResumeBatchDuplicateTracker } from "@/services/job-more-details/resume-batch-duplicate-tracker.util";
import { checkDuplicateResume } from "@/services/job-more-details/resume-check-duplicate-resume.util";
import { parseResumeAfterS3Upload } from "@/services/job-more-details/resume-parse-resume-after-s3-upload.util";
import { resolveCancelledParseResult } from "@/services/job-more-details/resume-resolve-cancelled-parse-result.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import { setFileProgressMilestone } from "@/services/job-more-details/resume-set-file-progress-milestone.util";
import { uploadFileToS3WithProgress } from "@/services/job-more-details/resume-upload-file-to-s3-with-progress.util";
import type { GradingProgressMap, UploadProgress } from "@/types/job";

const NON_RETRYABLE_ERRORS = [
  "File size limit exceeded",
  "Invalid file format",
  "Authentication failed",
  "Cancelled by user",
  "Too many requests",
  "bad XRef",
  "XRef entry",
  "Invalid PDF",
];

function isRetryableError(errorMessage: string): boolean {
  return !NON_RETRYABLE_ERRORS.some((nonRetryable) =>
    errorMessage.includes(nonRetryable)
  );
}

export async function performSingleUploadAttempt(
  ctx: ResumeServiceContext,
  options: {
    file: File;
    attempt: number;
    maxRetries: number;
    setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
    setGradingProgressMap?: React.Dispatch<
      React.SetStateAction<GradingProgressMap>
    >;
    parserFlow?: "whitetable" | "pratham";
    batchTracker?: ResumeBatchDuplicateTracker;
    batchFileKey?: string;
  }
): Promise<
  | { success: true; s3Url: string; cvContent: unknown }
  | {
      success: false;
      error: string;
      shouldRetry: boolean;
      isDuplicate?: boolean;
    }
> {
  const { file, attempt, setUploadProgress, setGradingProgressMap } = options;

  return await uploadFileToS3WithProgress({
    file,
    attempt,
    setUploadProgress,
    setGradingProgressMap,
  }).then(
    async (s3Url) => {
      setFileProgressMilestone(
        file.name,
        45,
        setUploadProgress,
        setGradingProgressMap
      );

      if (ctx.abortController?.signal.aborted) {
        return {
          success: false,
          error: "Cancelled by user",
          shouldRetry: false,
        };
      }

      const { parseResponse, fileAbort } = await parseResumeAfterS3Upload(ctx, {
        file,
        s3Url,
        parserFlow: options.parserFlow,
      });

      const cancelled = resolveCancelledParseResult(
        ctx,
        file.name,
        parseResponse,
        fileAbort
      );
      if (cancelled) {
        return cancelled;
      }

      if (parseResponse.success) {
        const dupCheck = await checkDuplicateResume(
          ctx.jobId,
          parseResponse.cvContent,
          {
            batchTracker: options.batchTracker,
            fileKey: options.batchFileKey ?? file.name,
          }
        );
        if (dupCheck.duplicate) {
          return {
            success: false,
            error: dupCheck.message || "Duplicate resume found",
            shouldRetry: false,
            isDuplicate: true,
          };
        }

        setFileProgressMilestone(
          file.name,
          50,
          setUploadProgress,
          setGradingProgressMap
        );
        return { success: true, s3Url, cvContent: parseResponse.cvContent };
      }

      const error = parseResponse.error || "Failed to parse resume";
      return {
        success: false,
        error,
        shouldRetry: isRetryableError(error),
      };
    },
    (error) => {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to upload file to S3";
      captureError(error, {
        method: "performSingleUploadAttempt",
        context: `S3 upload failed for ${file.name}`,
      });

      return {
        success: false,
        error: errorMessage,
        shouldRetry: isRetryableError(errorMessage),
      };
    }
  );
}
