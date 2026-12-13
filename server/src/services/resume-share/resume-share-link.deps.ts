import { findJobAccessRefById } from "@queries/job-description.queries";
import { canRecruiterReadJob } from "@queries/job-read-access.queries";
import {
  findActiveResumeShareLink,
  findResumeShareLinkByShortId,
  findShareableApplicationById,
  insertResumeShareLink,
  revokeResumeShareLinkByShortId,
} from "@queries/resume-share-link.queries";
import { resolveFileViewLink } from "../file-view/resolve-file-view-link.service";
import type {
  ResumeShareDeps,
  ShareableApplication,
} from "./resume-share-link.service";

async function findApplication(
  applicationId: string
): Promise<ShareableApplication | null> {
  const doc = await findShareableApplicationById(applicationId);
  if (!doc?.jobId) {
    return null;
  }
  return {
    jobId: String(doc.jobId),
    organisationId: doc.organisationId ? String(doc.organisationId) : null,
    resume: typeof doc.resume === "string" && doc.resume ? doc.resume : null,
  };
}

async function canShare(jobId: string, userId: string): Promise<boolean> {
  const job = await findJobAccessRefById(jobId);
  return job ? await canRecruiterReadJob(job, userId) : false;
}

async function signFile(fileUrl: string): Promise<string | null> {
  const link = await resolveFileViewLink(fileUrl);
  return link.conversion === "failed" || !link.url ? null : link.url;
}

export const resumeShareDeps: ResumeShareDeps = {
  findApplication,
  canShare,
  findActive: findActiveResumeShareLink,
  findByShortId: findResumeShareLinkByShortId,
  insert: insertResumeShareLink,
  revoke: revokeResumeShareLinkByShortId,
  signFile,
};
