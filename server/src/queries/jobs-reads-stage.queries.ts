import { CLIENT_NOT_SHORTLISTED_MARKER } from "@hirelens/contracts/hiring-stages";
import { CLIENT_PIPELINE_STAGES } from "../constants/client-pipeline-stages";
import { UserHr } from "../model/user-hr.model";
import { assertCandidateProfileJobOwner } from "./assert-candidate-profile-job-owner.queries";
import { saveDocument } from "./cross-model/transactions.queries";
import {
  findOneAndUpdateJobApplication,
  findStagedApplicationById,
} from "./job-application.queries";
import { findJobDocById } from "./job-description.queries";
import { findUserHrRole } from "./user-hr.queries";

const REJECT_QUIT_STAGES = new Set([
  "Rejected",
  "Resume Reject",
  "Screening Reject",
  "Quit",
]);

function isRejectOrQuitStage(stage: string): boolean {
  return REJECT_QUIT_STAGES.has(stage);
}

function getExistingHistory(doc: Record<string, unknown>): string[] {
  const raw = doc.stageHistory;
  if (Array.isArray(raw) && raw.length > 0) {
    return raw as string[];
  }

  const existingStage = (doc.stage as string) || "Sourced";
  if (existingStage === "Sourced") {
    return ["Sourced"];
  }
  return ["Sourced", existingStage];
}

function updateStageHistory(
  history: string[],
  newStage: string,
  rejectReason: unknown
): string[] {
  const lastEntry = history.at(-1) || "Sourced";
  const lastStageName = lastEntry.includes(":")
    ? lastEntry.split(":")[0]
    : lastEntry;

  const reasons = Array.isArray(rejectReason)
    ? (rejectReason as string[]).filter(Boolean)
    : [];

  const isRejectOrQuit = isRejectOrQuitStage(newStage);

  const newEntry =
    isRejectOrQuit && reasons.length > 0
      ? `${newStage}:${reasons.join(",")}`
      : newStage;

  if (lastStageName === newStage) {
    const updated = [...history];
    updated[updated.length - 1] = newEntry;
    return updated;
  }
  return [...history, newEntry];
}

function normalizeRejectReasons(rejectReason: unknown): string[] {
  if (Array.isArray(rejectReason)) {
    return (rejectReason as unknown[]).filter(
      (reason): reason is string =>
        typeof reason === "string" && reason.trim().length > 0
    );
  }
  if (typeof rejectReason === "string" && rejectReason.trim().length > 0) {
    return [rejectReason];
  }
  return [];
}

function buildUpdateFields(
  hiringStage: string,
  stageHistory: string[],
  rejectReason: unknown
): Record<string, unknown> {
  const fields: Record<string, unknown> = {
    stage: hiringStage,
    stageHistory,
    updatedAt: new Date(),
  };

  if (isRejectOrQuitStage(hiringStage)) {
    const reasons = normalizeRejectReasons(rejectReason);
    if (reasons.length > 0) {
      fields.rejectReason = reasons;
    }
  }

  return fields;
}

async function assertClientStageAllowed(
  actorUserId: string,
  hiringStage: string,
  rejectReason: unknown
): Promise<void> {
  const role = await findUserHrRole(actorUserId);
  if (role !== "client") {
    return;
  }
  if ((CLIENT_PIPELINE_STAGES as readonly string[]).includes(hiringStage)) {
    return;
  }
  if (
    hiringStage === "Rejected" &&
    normalizeRejectReasons(rejectReason).includes(CLIENT_NOT_SHORTLISTED_MARKER)
  ) {
    return;
  }
  await UserHr.findOne({
    userId: actorUserId,
    role: { $ne: "client" },
  }).orFail();
}

export interface AdvanceHiringStageInput {
  applicationId: string;
  jobId?: unknown;
  hiringStage: string;
  rejectReason?: unknown;
  actorUserId: string;
}

export interface AdvancedHiringStage {
  updatedJobApplication: {
    _id: { toString(): string };
    jobId: { toString(): string };
    candidateUserId?: { toString(): string } | null;
    [key: string]: unknown;
  };
  previousStage: string | null;
}

export async function advanceHiringStage(
  input: AdvanceHiringStageInput
): Promise<AdvancedHiringStage> {
  const jobApplication = await findStagedApplicationById(
    input.applicationId,
    input.jobId
  )
    .lean<Record<string, unknown>>()
    .orFail();

  await assertCandidateProfileJobOwner({
    jobId: jobApplication.jobId,
    currentUserId: input.actorUserId,
  });

  await assertClientStageAllowed(
    input.actorUserId,
    input.hiringStage,
    input.rejectReason
  );

  const updatedHistory = updateStageHistory(
    getExistingHistory(jobApplication),
    input.hiringStage,
    input.rejectReason
  );
  const updateFields = buildUpdateFields(
    input.hiringStage,
    updatedHistory,
    input.rejectReason
  );

  const updated = await findOneAndUpdateJobApplication(
    {
      _id: input.applicationId,
      ...(input.jobId ? { jobId: input.jobId } : {}),
    },
    updateFields,
    {
      new: true,
      runValidators: true,
    }
  )
    .lean<AdvancedHiringStage["updatedJobApplication"]>()
    .orFail();

  return {
    updatedJobApplication: updated,
    previousStage: (jobApplication.stage as string) || null,
  };
}

const JOB_STATUS_BY_ACTION: Record<string, string> = {
  closed: "closed",
  draft: "drafted",
  active: "active",
};

function resolveJobStatusForAction(
  action: "closed" | "draft" | "active"
): string {
  return JOB_STATUS_BY_ACTION[action];
}

export async function applyJobStatusAction(input: {
  jobId: unknown;
  action: "closed" | "draft" | "active";
  actorUserId: string;
}): Promise<string> {
  const job = await findJobDocById(input.jobId).orFail();

  await assertCandidateProfileJobOwner({
    jobId: input.jobId,
    currentUserId: input.actorUserId,
    jobRef: job,
  });

  const status = resolveJobStatusForAction(input.action);
  job.status = status as typeof job.status;
  await saveDocument(job);
  return status;
}
