import {
  type AdvanceHiringStageInput,
  advanceHiringStage,
} from "@queries/jobs-reads-stage.queries";
import { isClientVisibleStage } from "../../constants/client-pipeline-stages";
import { logger } from "../../utils/logger";
import { notifyActivityInBackground } from "../activity/notify-activity.util";
import { ensureClientUserExists } from "../agency/ensure-client-user.util";
import { createCandidateNotification } from "../reminder-send/create-candidate-notification.util";
import { notifyRecruiterOfClientStageChange } from "../reminder-send/notify-recruiter-of-client-stage-change.util";

async function notifyStageCandidate(params: {
  candidateUserId: string | undefined;
  actorUserId: string;
  jobId: string;
  jobApplicationId: string;
  previousStage: string | null;
  hiringStage: string;
  rejectReason: unknown;
  applicationRef?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
  } | null;
}): Promise<void> {
  if (!(params.candidateUserId && params.actorUserId)) {
    return;
  }
  await createCandidateNotification({
    recipientUserId: params.candidateUserId,
    actorUserId: params.actorUserId,
    jobId: params.jobId,
    jobApplicationId: params.jobApplicationId,
    type:
      params.hiringStage === "Rejected" ? "not_shortlisted" : "stage_change",
    fromStage: params.previousStage,
    toStage: params.hiringStage,
    applicationRef: params.applicationRef,
  });
}

function applicationRefFrom(
  updatedJobApplication: Record<string, unknown> & {
    firstName?: unknown;
    lastName?: unknown;
    email?: unknown;
  }
) {
  return {
    firstName: (updatedJobApplication.firstName as string | null) ?? null,
    lastName: (updatedJobApplication.lastName as string | null) ?? null,
    email: (updatedJobApplication.email as string | null) ?? null,
  };
}

export async function applyHiringStageChange(input: AdvanceHiringStageInput) {
  const { updatedJobApplication, previousStage } =
    await advanceHiringStage(input);

  const jobId = updatedJobApplication.jobId.toString();
  const jobApplicationId = updatedJobApplication._id.toString();
  const applicationRef = applicationRefFrom(
    updatedJobApplication as Record<string, unknown> & {
      firstName?: unknown;
      lastName?: unknown;
      email?: unknown;
    }
  );

  if (isClientVisibleStage(input.hiringStage)) {
    await ensureClientUserExists(jobId);
  }

  if (previousStage !== input.hiringStage) {
    const candidateName =
      [applicationRef.firstName, applicationRef.lastName]
        .map((part) => part?.trim())
        .filter(Boolean)
        .join(" ") ||
      applicationRef.email ||
      "A candidate";
    const rejected = input.hiringStage === "Rejected";
    notifyActivityInBackground({
      actorUserId: input.actorUserId,
      jobId,
      jobApplicationId,
      type: "stage_change",
      title: rejected ? "Candidate rejected" : "Hiring stage changed",
      body: (jobTitle) =>
        rejected
          ? `${candidateName} was rejected on ${jobTitle}`
          : `${candidateName} moved to ${input.hiringStage} on ${jobTitle}`,
      meta: {
        candidateName,
        fromStage: previousStage || null,
        toStage: input.hiringStage,
        reason: Array.isArray(input.rejectReason)
          ? (input.rejectReason as unknown[]).map(String).join(", ") || null
          : null,
      },
    });
  }

  notifyRecruiterOfClientStageChange({
    actorUserId: input.actorUserId,
    jobId,
    jobApplicationId,
    previousStage,
    hiringStage: input.hiringStage,
    rejectReason: input.rejectReason,
    applicationRef,
  }).catch((error: unknown) => {
    logger.error("Failed to notify recruiter of stage change", {
      error,
      jobApplicationId,
      hiringStage: input.hiringStage,
    });
  });

  notifyStageCandidate({
    candidateUserId: updatedJobApplication.candidateUserId?.toString(),
    actorUserId: input.actorUserId,
    jobId,
    jobApplicationId,
    previousStage,
    hiringStage: input.hiringStage,
    rejectReason: input.rejectReason,
    applicationRef,
  }).catch((error: unknown) => {
    logger.error("Failed to notify candidate of stage change", {
      error,
      jobApplicationId,
      hiringStage: input.hiringStage,
    });
  });

  return updatedJobApplication;
}
