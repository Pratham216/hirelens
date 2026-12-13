import { captureError } from "@/services/analytics";
import type { ResumeBatchDuplicateTracker } from "@/services/job-more-details/resume-batch-duplicate-tracker.util";

export async function checkDuplicateResume(
  jobId: string,
  cvContent: unknown,
  options?: {
    batchTracker?: ResumeBatchDuplicateTracker;
    fileKey?: string;
  }
): Promise<{ duplicate: boolean; message?: string }> {
  if (options?.batchTracker && options.fileKey) {
    const batchDup = options.batchTracker.claimParsedIdentity(
      cvContent,
      options.fileKey
    );
    if (batchDup.duplicate) {
      return batchDup;
    }
  }

  if (!jobId) {
    return { duplicate: false };
  }

  const parsedContent = cvContent as {
    resume?: {
      About?: {
        Email?: string | null;
      };
    };
  };

  const email = parsedContent?.resume?.About?.Email;

  if (!email || typeof email !== "string") {
    return { duplicate: false };
  }

  const { checkDuplicateApplicationService } = await import(
    "@/services/job-more-details/candidate-import.service"
  );
  return await checkDuplicateApplicationService(jobId, email).then(
    (resolved) => resolved,
    (error) => {
      captureError(error, { message: "Duplicate check failed:" });
      return { duplicate: false };
    }
  );
}
