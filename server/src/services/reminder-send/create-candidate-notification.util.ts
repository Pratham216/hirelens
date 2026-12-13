import { findNotificationApplication } from "@queries/job-application.queries";
import { findJobTitleCodeById } from "@queries/job-description.queries";
import type { CreateCandidateNotificationInput } from "../../types/create-candidate-notification-input.type";
import type { NotificationMeta } from "../../types/notification-meta.type";
import { persistAndEmitNotification } from "./notification-persist.util";

type NotificationApplication = {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
} | null;

type NotificationJob = {
  job_title?: string | null;
  job_code?: string | null;
} | null;

async function fetchNotificationJob(
  jobId: string,
  jobRef?: CreateCandidateNotificationInput["jobRef"]
): Promise<{
  job: NotificationJob;
  jobTitle: string;
}> {
  const job = (jobRef ??
    (await findJobTitleCodeById(jobId))) as NotificationJob;
  return { job, jobTitle: job?.job_title?.trim() || "a job" };
}

async function fetchNotificationApplication(
  jobApplicationId: string | null | undefined,
  applicationRef?: CreateCandidateNotificationInput["applicationRef"]
): Promise<NotificationApplication> {
  if (applicationRef !== undefined) {
    return applicationRef;
  }
  if (!jobApplicationId) {
    return null;
  }
  return (await findNotificationApplication(
    jobApplicationId
  )) as NotificationApplication;
}

function resolveCandidateDisplayName(
  application: NotificationApplication
): string | null {
  if (!application) {
    return null;
  }
  const fullName = [application.firstName, application.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  return fullName || application.email?.trim() || null;
}

function resolveNotificationTitle(
  input: CreateCandidateNotificationInput
): string {
  if (input.title) {
    return input.title;
  }
  if (input.type === "not_shortlisted") {
    return "Application update";
  }
  if (input.type === "ai_interview_prompt") {
    return "Complete your AI interview";
  }
  return "Application stage updated";
}

function resolveNotificationBody(
  input: CreateCandidateNotificationInput,
  jobTitle: string
): string {
  if (input.body) {
    return input.body;
  }
  if (input.type === "ai_interview_prompt") {
    return `You're invited to complete an AI interview for ${jobTitle}.`;
  }
  return `Your application for ${jobTitle} moved to ${input.toStage || "a new stage"}.`;
}

function buildCandidateNotificationMeta(
  input: CreateCandidateNotificationInput,
  candidateName: string | null,
  job: NotificationJob,
  jobTitle: string
): NotificationMeta {
  return {
    fromStage: input.fromStage ?? null,
    toStage: input.toStage ?? null,
    candidateName,
    jobTitle,
    jobCode: job?.job_code?.trim() || null,
    commentPreview: null,
  };
}

function resolveCandidateNotificationLink(
  input: CreateCandidateNotificationInput
): string {
  if (input.link) {
    return input.link;
  }
  return `/applications?jobId=${input.jobId}&applicationId=${input.jobApplicationId || ""}`;
}

async function persistAndEmitCandidateNotification(
  input: CreateCandidateNotificationInput,
  title: string,
  body: string,
  meta: NotificationMeta,
  link: string
): Promise<void> {
  await persistAndEmitNotification({
    recipientUserId: input.recipientUserId,
    actorUserId: input.actorUserId,
    jobId: input.jobId,
    jobApplicationId: input.jobApplicationId ?? null,
    type: input.type,
    title,
    body,
    meta,
    link,
  });
}

export async function createCandidateNotification(
  input: CreateCandidateNotificationInput
): Promise<void> {
  if (!input.recipientUserId) {
    return;
  }

  const { job, jobTitle } = await fetchNotificationJob(
    input.jobId,
    input.jobRef
  );
  const application = await fetchNotificationApplication(
    input.jobApplicationId,
    input.applicationRef
  );
  const candidateName = resolveCandidateDisplayName(application);
  const title = resolveNotificationTitle(input);
  const body = resolveNotificationBody(input, jobTitle);
  const meta = buildCandidateNotificationMeta(
    input,
    candidateName,
    job,
    jobTitle
  );
  const link = resolveCandidateNotificationLink(input);

  await persistAndEmitCandidateNotification(input, title, body, meta, link);
}
