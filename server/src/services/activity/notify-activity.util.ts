import { findJobPosterTitleCodeById } from "@queries/job-description.queries";
import type { NotificationMeta } from "../../types/notification-meta.type";
import type { NotificationType } from "../../types/notification-type.type";
import { logger } from "../../utils/logger";
import { persistAndEmitNotification } from "../reminder-send/notification-persist.util";

export interface ActivityNotificationInput {
  actorUserId: unknown;
  jobId: unknown;
  jobApplicationId?: unknown;
  type: NotificationType;
  title: string;
  /** Builds the line shown in the bell; receives the job title. */
  body: (jobTitle: string) => string;
  meta?: NotificationMeta;
  link?: string;
}

/**
 * Records something a user did in HireLens (job edits, uploads, stage changes)
 * in the notification bell of the person who did it and of the job's owner.
 * Never throws: a failed notification must not fail the action itself.
 */
export async function notifyActivity(input: ActivityNotificationInput): Promise<void> {
  try {
    const jobId = String(input.jobId);
    const job = await findJobPosterTitleCodeById(jobId);
    const jobTitle = job?.job_title?.trim() || "a job";
    const recipients = new Set<string>([String(input.actorUserId)]);
    if (job?.added_by) {
      recipients.add(String(job.added_by));
    }
    const meta: NotificationMeta = {
      jobTitle,
      jobCode: job?.job_code?.trim() || null,
      ...input.meta,
    };
    const link =
      input.link ??
      (input.jobApplicationId
        ? `/jobs/more/${jobId}?page=0&candidateId=${String(input.jobApplicationId)}`
        : `/jobs/more/${jobId}`);
    for (const recipientUserId of recipients) {
      await persistAndEmitNotification({
        recipientUserId,
        actorUserId: input.actorUserId,
        jobId,
        jobApplicationId: input.jobApplicationId ?? null,
        type: input.type,
        title: input.title,
        body: input.body(jobTitle),
        meta,
        link,
      });
    }
  } catch (error) {
    logger.error("Failed to record activity notification", {
      error,
      type: input.type,
    });
  }
}

/** Fire-and-forget wrapper for request handlers. */
export function notifyActivityInBackground(input: ActivityNotificationInput): void {
  void notifyActivity(input);
}
