import { markGradingTaskAwaitingRetry } from "@queries/cv-grading.queries";
import { deleteManyJobApplications } from "@queries/job-application.queries";
import type { Job } from "bullmq";
import { cleanupDeletedApplications } from "../../services/bulk-import/cleanup-deleted-applications.util";
import { finishGrading } from "../../services/progress/stage-reporter.service";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { logger } from "../../utils/logger";
import { isTerminalAttemptFailure } from "../utils/queue-reliability.util";
import type { CVGradingJobData } from "./types";

export function resolveCandidateErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return "Failed to grade candidate";
}

export async function removeFailedBulkApplications(
  errors: Array<{ item: JobAppDoc; index: number; error: unknown }>
): Promise<void> {
  const failedIds = errors
    .map((entry) => entry.item?._id?.toString())
    .filter((id): id is string => Boolean(id));
  if (failedIds.length === 0) {
    return;
  }
  await deleteManyJobApplications({ _id: { $in: failedIds } }).then(() =>
    cleanupDeletedApplications(failedIds)
  );
}

export async function rejectGradingAttempt(
  job: Job<CVGradingJobData>,
  error: unknown
): Promise<never> {
  const { taskId, job_id, userId = "" } = job.data;
  logger.error("Queue Worker CV grading error:", error);
  if (!isTerminalAttemptFailure(job, error)) {
    logger.warn(
      `[Queue Worker] Grading task ${taskId} failed on attempt ${job.attemptsMade + 1} of ${job.opts.attempts ?? 1}; retrying`
    );
    await markGradingTaskAwaitingRetry(taskId);
    return Promise.reject(error);
  }
  await finishGrading(userId, taskId, job_id, {
    ok: false,
    error: (error as { message?: string }).message || "Internal Server Error",
  });
  return Promise.reject(error);
}
