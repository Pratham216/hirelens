import {
  countApplicationsByJobIds,
  findAdminUserEmailsByIds,
  findApplicationsWithJobOrgMismatch,
  findHrFullByUserId,
  findJobFullById,
  findJobLeanTitleById,
  findJobsByAuthorId,
  findJobsWithOwnerOrgMismatch,
  findOrgNamesByIds,
  findUserAccountById,
} from "@queries/org-admin.queries";
import { findOrganisationLeanById } from "@queries/organisation.queries";

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

const toValidObjectIdString = (value: unknown): string | null => {
  if (typeof value === "string" && OBJECT_ID_PATTERN.test(value)) {
    return value;
  }
  if (value && typeof value !== "string") {
    const text = String(value);
    return OBJECT_ID_PATTERN.test(text) ? text : null;
  }
  return null;
};

export async function getOrgDriftReport(limit = 100) {
  const [jobDrift, applicationDrift] = await Promise.all([
    findJobsWithOwnerOrgMismatch(limit),
    findApplicationsWithJobOrgMismatch(limit),
  ]);
  const jobIds = [
    ...new Set(
      [
        ...jobDrift.map((row) => row._id),
        ...applicationDrift.map((row) => row.jobId),
      ]
        .map((id) => toValidObjectIdString(id))
        .filter((id): id is string => id !== null)
    ),
  ];
  const orgIds = [
    ...new Set(
      [
        ...jobDrift.map((row) => row.organisationId),
        ...jobDrift.map((row) => row.ownerOrganisationId),
        ...applicationDrift.map((row) => row.organisationId),
        ...applicationDrift.map((row) => row.jobOrganisationId),
      ]
        .map((id) => toValidObjectIdString(id))
        .filter((id): id is string => id !== null)
    ),
  ];
  const [jobDocs, orgDocs] = await Promise.all([
    Promise.all(jobIds.map((id) => findJobLeanTitleById(id))),
    findOrgNamesByIds(orgIds),
  ]);
  const titleByJobId = new Map(
    jobDocs
      .filter((doc): doc is NonNullable<typeof doc> => Boolean(doc))
      .map((doc) => [String(doc._id), doc.job_title as string | null])
  );
  const nameByOrgId = new Map(
    orgDocs.map((doc) => [
      String(doc._id),
      (doc as { organization_name?: string }).organization_name ?? null,
    ])
  );
  const toIdString = (value: unknown): string | null =>
    value === null || value === undefined ? null : String(value);
  return {
    jobs: jobDrift.map((row) => ({
      ...row,
      _id: String(row._id),
      organisationId: toIdString(row.organisationId),
      organisationName: nameByOrgId.get(String(row.organisationId)) ?? null,
      added_by: String(row.added_by),
      ownerOrganisationId: String(row.ownerOrganisationId),
      ownerOrganisationName:
        nameByOrgId.get(String(row.ownerOrganisationId)) ?? null,
      job_title: titleByJobId.get(String(row._id)) ?? null,
    })),
    applications: applicationDrift.map((row) => ({
      ...row,
      _id: String(row._id),
      jobId: toIdString(row.jobId),
      job_title: row.jobId
        ? (titleByJobId.get(String(row.jobId)) ?? null)
        : null,
      organisationId: toIdString(row.organisationId),
      organisationName: nameByOrgId.get(String(row.organisationId)) ?? null,
      jobOrganisationId: toIdString(row.jobOrganisationId),
      jobOrganisationName:
        nameByOrgId.get(String(row.jobOrganisationId)) ?? null,
    })),
  };
}

export async function getUserRecord(userId: string) {
  const [account, hr] = await Promise.all([
    findUserAccountById(userId),
    findHrFullByUserId(userId),
  ]);
  if (!(account || hr)) {
    return null;
  }
  const jobs = hr ? await findJobsByAuthorId(hr.userId) : [];
  const jobIds = jobs.map((job) => job._id);
  const applications =
    jobIds.length > 0 ? await countApplicationsByJobIds(jobIds) : 0;
  const orgName = hr?.organisationId
    ? await findOrganisationLeanById(
        hr.organisationId,
        "organization_name slug"
      )
    : null;
  return {
    account,
    profile: hr,
    organisationName:
      (orgName as { organization_name?: string } | null)?.organization_name ??
      null,
    jobsOwned: jobs.length,
    applicationsOnOwnedJobs: applications,
  };
}

export async function getJobRecord(jobId: string) {
  const job = await findJobFullById(jobId);
  if (!job) {
    return null;
  }
  const typed = job as { added_by?: unknown; organisationId?: unknown };
  const [ownerRows, org, applications] = await Promise.all([
    typed.added_by ? findAdminUserEmailsByIds([typed.added_by]) : [],
    typed.organisationId
      ? findOrganisationLeanById(typed.organisationId, "organization_name slug")
      : null,
    countApplicationsByJobIds([job._id]),
  ]);
  const ownerEmail = ownerRows[0]?.email ?? null;
  return { job, applications, org, ownerEmail };
}
