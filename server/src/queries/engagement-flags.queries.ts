import mongoose from "mongoose";
import { FlaggedCandidateLog } from "../model/flagged-candidate-log.model";
import { findJobApplicationLeanById } from "./job-application.queries";

export async function flagCandidateForReview(params: {
  candidateId: string;
  reason: string;
  userEmail: string | undefined;
}): Promise<{ candidateId: string; flaggedBy: string }> {
  const { candidateId, reason, userEmail } = params;
  const flaggedBy = (userEmail ?? "").toLowerCase();

  const candidate = await findJobApplicationLeanById(candidateId).orFail();

  const candidateName = [
    candidate.firstName,
    candidate.middleName,
    candidate.lastName,
  ]
    .filter(Boolean)
    .join(" ");
  const candidateEmail = candidate.email || "";
  const resumeLink = candidate.resume || "";

  await FlaggedCandidateLog.create({
    candidateId: new mongoose.Types.ObjectId(candidateId),
    flaggedBy,
    candidateName,
    candidateEmail,
    resumeLink,
    reason: reason.trim(),
    resumeParsedData: candidate.resumeParsedData || null,
    cvGrading: candidate.cvGrading || null,
    emailSent: false,
  });

  return { candidateId, flaggedBy };
}

function selectFlaggedLogPayload(
  log: { cvGrading?: unknown; resumeParsedData?: unknown },
  type: unknown
): unknown {
  return type === "grading" ? log.cvGrading : log.resumeParsedData;
}

export async function findFlaggedCandidateLogJsonPayload(params: {
  id: string | undefined;
  type: unknown;
  requesterEmail: string;
}): Promise<unknown> {
  const { id, type, requesterEmail } = params;
  // Only the HR user who flagged the candidate can download this data.
  const log = await FlaggedCandidateLog.findOne(
    { _id: id, flaggedBy: requesterEmail },
    null,
    { lean: true }
  ).orFail();

  return selectFlaggedLogPayload(log, type);
}

export type IFlaggedCandidateLog =
  import("../model/flagged-candidate-log.model").IFlaggedCandidateLog;

export function findPendingFlaggedCandidateLogs(): Promise<
  IFlaggedCandidateLog[]
> {
  return FlaggedCandidateLog.find(
    {
      emailSent: false,
    },
    null,
    { sort: { createdAt: 1 } }
  ).exec();
}

export async function markFlaggedCandidateLogsEmailed(
  logIds: Array<string | mongoose.Types.ObjectId>,
  now: Date
): Promise<{ modifiedCount: number }> {
  const result = await FlaggedCandidateLog.updateMany(
    { _id: { $in: logIds } },
    { $set: { emailSent: true, emailSentAt: now } }
  );
  return { modifiedCount: result.modifiedCount ?? 0 };
}
