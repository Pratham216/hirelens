import { JobApplication } from "../model/job-application.model";
import { ResumeShareLink } from "../model/resume-share-link.model";
import { toObjectIdOrNull } from "../utils/object-id.util";

export interface ResumeShareLinkRecord {
  shortId: string;
  applicationId: string;
  organisationId: string | null;
  createdBy: string;
  revokedAt: Date | null;
}

interface ResumeShareLinkLean {
  shortId: string;
  applicationId: unknown;
  organisationId?: unknown;
  createdBy: unknown;
  revokedAt?: Date | null;
}

function toRecord(
  doc: ResumeShareLinkLean | null
): ResumeShareLinkRecord | null {
  if (!doc) {
    return null;
  }
  return {
    shortId: doc.shortId,
    applicationId: String(doc.applicationId),
    organisationId: doc.organisationId ? String(doc.organisationId) : null,
    createdBy: String(doc.createdBy),
    revokedAt: doc.revokedAt ?? null,
  };
}

export async function findResumeShareLinkByShortId(
  shortId: string
): Promise<ResumeShareLinkRecord | null> {
  const doc = await ResumeShareLink.findOne({ shortId })
    .lean<ResumeShareLinkLean>()
    .exec();
  return toRecord(doc);
}

export async function findActiveResumeShareLink(
  applicationId: string,
  createdBy: string
): Promise<ResumeShareLinkRecord | null> {
  const doc = await ResumeShareLink.findOne({
    applicationId: toObjectIdOrNull(applicationId),
    createdBy: toObjectIdOrNull(createdBy),
    revokedAt: null,
  })
    .lean<ResumeShareLinkLean>()
    .exec();
  return toRecord(doc);
}

export async function insertResumeShareLink(
  record: ResumeShareLinkRecord
): Promise<void> {
  await ResumeShareLink.create({
    shortId: record.shortId,
    applicationId: toObjectIdOrNull(record.applicationId),
    organisationId: toObjectIdOrNull(record.organisationId),
    createdBy: toObjectIdOrNull(record.createdBy),
    revokedAt: record.revokedAt,
  });
}

export async function revokeResumeShareLinkByShortId(
  shortId: string,
  revokedAt: Date
): Promise<boolean> {
  const result = await ResumeShareLink.updateOne(
    { shortId, revokedAt: null },
    { $set: { revokedAt } }
  );
  return result.modifiedCount > 0;
}

export function findShareableApplicationById(applicationId: string) {
  const id = toObjectIdOrNull(applicationId);
  if (!id) {
    return Promise.resolve(null);
  }
  return JobApplication.findById(id, "jobId organisationId resume")
    .lean<{ jobId?: unknown; organisationId?: unknown; resume?: unknown }>()
    .exec();
}
