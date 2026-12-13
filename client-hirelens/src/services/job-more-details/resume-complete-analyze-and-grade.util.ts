import type React from "react";
import { captureError } from "@/services/analytics";
import type {
  AnalyzeAndGradeResumesOptions,
} from "@/services/job-more-details/resume-analyze-and-grade-resumes-options.type";
import { getDuplicateResumesCount } from "@/services/job-more-details/resume-get-duplicate-resumes-count.util";
import { getFailedResumesCount } from "@/services/job-more-details/resume-get-failed-resumes-count.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import type { UploadCvResponses } from "@/types/job";

interface CompleteAnalyzeAndGradeParams {
  ctx: ResumeServiceContext;
  options: AnalyzeAndGradeResumesOptions;
  uploadedResumes: File[];
  currentResponses: UploadCvResponses;
  gradingTimeMs: number;
}

export async function completeAnalyzeAndGrade({
  ctx,
  options,
  uploadedResumes,
  currentResponses,
  gradingTimeMs,
}: CompleteAnalyzeAndGradeParams): Promise<void> {
  const {
    setIsSuccess,
    fetchJobDetails,
    handleCloseUploadPopup,
    onClose,
    onSaveFailed,
  } = options;

  await fetchJobDetails().catch((err) =>
    captureError(err, { message: "Failed to refresh job details:" })
  );

  setIsSuccess(true);

  const failedCount = getFailedResumesCount(uploadedResumes, currentResponses);
  const duplicateCount = getDuplicateResumesCount(
    uploadedResumes,
    currentResponses
  );

  options.onComplete?.({
    jobId: ctx.jobId,
    jobTitle: options.jobTitle ?? "",
    resumeCount: uploadedResumes.length,
    gradingTimeMs,
    failedCount,
    duplicateCount,
  });

  if (failedCount > 0 && onSaveFailed) {
    const failedFiles = uploadedResumes.filter((file) => {
      const resp = currentResponses[file.name];
      return resp && resp.success === false && !resp.isDuplicate;
    });
    const pendingSave = onSaveFailed(failedFiles);
    if (pendingSave instanceof Promise) {
      await pendingSave.then(
        () => undefined,
        (e: unknown) => {
          captureError(e, {
            message: "Failed to save failed resumes via callback",
          });
        }
      );
    }
  }

  if (failedCount === 0) {
    setTimeout(() => {
      handleCloseUploadPopup();
      onClose?.({} as React.SyntheticEvent, "close");
    }, 2000);
  }
}

export function handleAnalyzeAndGradePipelineError(
  error: unknown,
  ctx: ResumeServiceContext
): string | null {
  if (ctx.abortController?.signal.aborted) {
    return null;
  }

  return `An unexpected error occurred during processing: ${error instanceof Error ? error.message : String(error)}`;
}
