import { findNotificationApplication } from "@queries/job-application.queries";
import { findJobPosterTitleCodeById } from "@queries/job-description.queries";
import { findUserHrRole } from "@queries/user-hr.queries";
import type { CreateRecruiterNotificationInput } from "../../types/create-recruiter-notification-input.type";
import type { NotificationMeta } from "../../types/notification-meta.type";
import type { NotificationType } from "../../types/notification-type.type";
import { persistAndEmitNotification } from "./notification-persist.util";

function formatCandidateName(application: {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}): string {
  const name = [application.firstName, application.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  return name || application.email?.trim() || "a candidate";
}

function buildCopy(params: {
  type: NotificationType;
  candidateName: string;
  jobTitle: string;
}): { title: string; body: string } {
  const { type, candidateName, jobTitle } = params;

  if (type === "not_shortlisted") {
    return {
      title: "Not shortlisted",
      body: `Client moved ${candidateName} on ${jobTitle}`,
    };
  }
  if (type === "comment_added") {
    return {
      title: "New screening comment",
      body: `Client added a screening comment on ${candidateName} (${jobTitle})`,
    };
  }
  if (type === "comment_deleted") {
    return {
      title: "Comment deleted",
      body: `Client deleted a screening comment on ${candidateName} (${jobTitle})`,
    };
  }

  return {
    title: "Stage updated",
    body: `Client moved ${candidateName} on ${jobTitle}`,
  };
}

export async function createRecruiterNotificationFromClientAction(
  input: CreateRecruiterNotificationInput
): Promise<void> {
  const actorRole =
    input.actorRoleRef === undefined
      ? await findUserHrRole(input.actorUserId)
      : input.actorRoleRef;
  if (actorRole !== "client") {
    return;
  }

  const job =
    input.jobRef === undefined
      ? await findJobPosterTitleCodeById(input.jobId)
      : input.jobRef;
  if (!job?.added_by) {
    return;
  }

  const recipientUserId = job.added_by.toString();
  if (recipientUserId === input.actorUserId) {
    return;
  }

  const application =
    input.applicationRef === undefined
      ? await findNotificationApplication(input.jobApplicationId)
      : input.applicationRef;
  const candidateName = application
    ? formatCandidateName(application)
    : "a candidate";
  const jobTitle = job.job_title?.trim() || "a job";

  const { title, body } = buildCopy({
    type: input.type,
    candidateName,
    jobTitle,
  });

  const meta: NotificationMeta = {
    fromStage: input.fromStage ?? null,
    toStage: input.toStage ?? null,
    candidateName,
    jobTitle,
    jobCode: job.job_code?.trim() || null,
    commentPreview: input.commentPreview?.slice(0, 200) || null,
    reason: input.reason?.trim() || null,
  };

  const link = `/jobs/more/${input.jobId}?page=0&candidateId=${input.jobApplicationId}`;
  await persistAndEmitNotification({
    recipientUserId: job.added_by,
    actorUserId: input.actorUserId,
    jobId: input.jobId,
    jobApplicationId: input.jobApplicationId,
    type: input.type,
    title,
    body,
    meta,
    link,
  });
}
