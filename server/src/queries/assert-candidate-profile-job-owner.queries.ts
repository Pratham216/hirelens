import {
  findJobAccessRefById,
  findOwnedJobDocById,
} from "@queries/job-description.queries";
import { findOrganisationLeanById } from "@queries/organisation.queries";
import {
  findUserHrClientScope,
  findUserHrOrgScope,
} from "@queries/user-hr.queries";
import type { JobAccessDoc } from "../types/job-access-doc.type";
import { compareCompanyProfileIds } from "../utils/company-profile-access.util";

const resolveJobProfileName = (
  job: JobAccessDoc,
  organisation: {
    organization_name?: string | null;
    organizationProfiles?: { organization_name?: string | null }[];
  } | null
): string => {
  return (
    job.organizationProfileName?.trim() ||
    organisation?.organization_name?.trim() ||
    ""
  );
};

async function assertClientCanViewCandidateProfile(params: {
  job: JobAccessDoc;
  currentUserId: string;
  clientProfileName?: string | null;
  clientProfileId?: string | null;
}): Promise<boolean> {
  const { job, currentUserId, clientProfileName, clientProfileId } = params;
  const viewerScope = await findUserHrOrgScope(currentUserId);
  const viewerOrgIds = [
    viewerScope?.organisationId,
    ...(viewerScope?.clientOrganisationIds || []),
  ]
    .map((id) => String(id || ""))
    .filter((id) => id.length > 0);
  const jobOrgId =
    typeof job.organisationId === "string"
      ? job.organisationId
      : job.organisationId?.toString?.() || "";

  if (!viewerOrgIds.includes(jobOrgId)) {
    return false;
  }

  const idAccess = compareCompanyProfileIds(
    clientProfileId,
    job.organizationProfileId
  );
  if (idAccess !== null) {
    return idAccess;
  }

  const scopedProfile = clientProfileName?.trim();
  if (!scopedProfile) {
    return false;
  }

  const orgId =
    typeof job.organisationId === "string"
      ? job.organisationId
      : job.organisationId?.toString?.() || "";
  const organisation = orgId ? await findOrganisationLeanById(orgId) : null;
  const jobProfileName = resolveJobProfileName(job, organisation);
  return jobProfileName === scopedProfile;
}

export async function assertCandidateProfileJobOwner(params: {
  jobId: unknown;
  currentUserId: string;
  jobRef?: JobAccessDoc | null;
}): Promise<void> {
  const { jobId, currentUserId, jobRef } = params;

  const job = jobRef ?? (await findJobAccessRefById(jobId).orFail());

  const ownerId = job.added_by?.toString() || "";
  if (ownerId === currentUserId) {
    return;
  }

  const viewerHr = await findUserHrClientScope(currentUserId);

  if (viewerHr?.role === "client") {
    const allowed = await assertClientCanViewCandidateProfile({
      job,
      currentUserId,
      clientProfileName: viewerHr.clientProfileName,
      clientProfileId: viewerHr.clientProfileId,
    });
    if (allowed) {
      return;
    }
    await findOwnedJobDocById(jobId, currentUserId).orFail();
    return;
  }

  await findOwnedJobDocById(jobId, currentUserId).orFail();
  return;
}
