import { formatRecruiterName } from "@utils/format-recruiter-name.util";
import mongoose from "mongoose";
import { JobApplication } from "../model/job-application.model";
import { filterOutClientUsers } from "./helpers/client-users-filter.helper";
import { findOrganisationTeammateUserIds } from "./helpers/organisation-teammates.helper";
import {
  aggregateJobApplications,
  findImportDeletableRowsByIds,
  findJobApplicationDocById,
  findSourceCandidatesByJobIds,
} from "./job-application.queries";
import {
  aggregateJobDescriptions,
  findImportSourceJobRows,
  findJobDescriptionByIdAndUpdate,
  findJobLeanById,
  findSourceJobsByIds,
} from "./job-description.queries";
import { findOrganisationsByIds } from "./organisation.queries";
import { findRecruiterEmailsByIds } from "./user.queries";
import { findUserHrNamesByUserIds, findUserHrOrgId } from "./user-hr.queries";

interface BulkImportScreeningConfig {
  preDefined?: string[];
  custom?: { question?: string }[];
}

export interface BulkImportTargetJob {
  _id: unknown;
  organisationId: unknown;
  added_by?: unknown;
  screeningQuestions?: BulkImportScreeningConfig | null;
  jdGrading?: unknown;
  total_marks?: number;
}

export type ImportJobApplication = NonNullable<
  Awaited<ReturnType<typeof findJobApplicationDocById>>
>;
export interface ImportSourcingOption {
  userId: string;
  name: string;
}

export interface ImportSourcingOptionWithCount extends ImportSourcingOption {
  jobCount: number;
}

interface ImportRecruiterUser {
  _id: mongoose.Types.ObjectId;
  email?: string;
}

interface ImportOrganisationDoc {
  _id?: unknown;
  organization_name?: string;
  organizationProfiles?: Array<{
    profileId?: string;
    organization_name?: string;
  }>;
}

export interface ImportSourceJobRow {
  _id: string;
  job_title?: string | null;
  job_code?: string | null;
  status?: string | null;
  job_location?: string | null;
  organizationProfileName?: string;
  createdAt?: unknown;
  candidateCount: number;
  sourcedBy: { userId: string; name: string } | null;
}

export function resolveImportSourceIds(
  sourceJobId?: string,
  sourceJobIds?: string[]
): string[] {
  if (sourceJobIds && Array.isArray(sourceJobIds)) {
    return sourceJobIds;
  }
  if (sourceJobId) {
    return [sourceJobId];
  }
  return [];
}

async function resolveImportOrgId(userId: string): Promise<string | null> {
  const userHrOrgId = await findUserHrOrgId(userId);
  return userHrOrgId ? String(userHrOrgId) : null;
}

export async function resolveBulkImportAuthorization(params: {
  userId: string;
  userEmail: string | undefined;
  targetJobId: string;
  sourceJobIds: string[];
}): Promise<{ targetJob: BulkImportTargetJob; orgId: string } | null> {
  const { userId, targetJobId, sourceJobIds } = params;

  const orgId = await resolveImportOrgId(userId);
  if (!orgId) {
    return null;
  }

  const [targetJobDoc, sourceJobDocs] = await Promise.all([
    findJobLeanById(targetJobId).lean<BulkImportTargetJob>().orFail(),
    findSourceJobsByIds(sourceJobIds).lean<BulkImportTargetJob[]>(),
  ]);
  if (sourceJobDocs.length === 0) {
    return null;
  }

  const targetJob = targetJobDoc;
  if (String(targetJob.organisationId) !== orgId) {
    return null;
  }
  for (const sourceJob of sourceJobDocs) {
    if (String(sourceJob.organisationId) !== orgId) {
      return null;
    }
  }

  return { targetJob, orgId };
}

export async function findSourceCandidatesForImport(
  sourceJobIds: string[]
): Promise<Record<string, unknown>[]> {
  const candidates =
    await findSourceCandidatesByJobIds(sourceJobIds).lean<
      Record<string, unknown>[]
    >();

  return candidates;
}

export async function findExistingTargetImportEmails(
  targetJobId: string
): Promise<string[]> {
  const emails = await JobApplication.distinct("email", {
    jobId: targetJobId,
  });
  return (emails ?? []).filter(
    (email): email is string => typeof email === "string"
  );
}

export async function appendImportedApplicationsToJob(
  targetJobId: string,
  savedIds: unknown[]
): Promise<void> {
  await findJobDescriptionByIdAndUpdate(targetJobId, {
    $push: { applied_applications: { $each: savedIds } },
  });
}

export async function resolveImportGradingAccess(params: {
  userId: string;
  targetJobId: string;
  applicationId: string;
}): Promise<{
  application: ImportJobApplication;
  targetJob: BulkImportTargetJob;
} | null> {
  const { userId, targetJobId, applicationId } = params;

  const orgId = await resolveImportOrgId(userId);
  if (!orgId) {
    return null;
  }

  const application = await findJobApplicationDocById(applicationId).orFail();

  const targetJobDoc = await findJobLeanById(targetJobId)
    .lean<BulkImportTargetJob>()
    .orFail();
  const targetJob = targetJobDoc;
  if (String(targetJob.organisationId) !== orgId) {
    return null;
  }
  return { application, targetJob };
}

export async function importedApplicationExists(
  applicationId: string
): Promise<boolean> {
  const existing = await JobApplication.exists({ _id: applicationId });
  return existing !== null;
}

export async function assertCancelImportAccess(params: {
  userId: string;
  targetJobId: string;
}): Promise<boolean> {
  const { userId, targetJobId } = params;
  const orgId = await resolveImportOrgId(userId);
  if (!orgId) {
    return false;
  }
  const targetJob = await findJobLeanById(targetJobId).orFail();
  return String(targetJob.organisationId) === orgId;
}

export async function findDeletableImportedApplicationIds(
  applicationIds: string[],
  targetJobId: string
) {
  const deletable = await findImportDeletableRowsByIds(
    applicationIds,
    targetJobId
  );
  return deletable.map((app) => app._id);
}

export const normalizeQueryIdList = (value: unknown): string[] => {
  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const resolveProfileName = (
  job: {
    organizationProfileId?: unknown;
    organizationProfileIndex?: unknown;
    organizationProfileName?: unknown;
  },
  organisation: ImportOrganisationDoc | undefined
): string => {
  const profiles = Array.isArray(organisation?.organizationProfiles)
    ? organisation.organizationProfiles
    : [];
  const savedName =
    typeof job.organizationProfileName === "string"
      ? job.organizationProfileName.trim()
      : "";
  const selectedProfile =
    typeof job.organizationProfileId === "string" && job.organizationProfileId
      ? profiles.find(
          (profile) => profile.profileId === job.organizationProfileId
        )
      : profiles.find(
          (profile) =>
            profile.organization_name?.trim().toLowerCase() ===
            (savedName || organisation?.organization_name || "")
              .trim()
              .toLowerCase()
        );
  return (
    selectedProfile?.organization_name?.trim() ||
    (typeof job.organizationProfileName === "string"
      ? job.organizationProfileName.trim()
      : "") ||
    organisation?.organization_name?.trim() ||
    ""
  );
};

export async function resolveImportRecruiterContext(
  userId: string,
  userEmail: string | undefined
): Promise<{
  recruiterUserIds: mongoose.Types.ObjectId[];
  sourcingOptions: ImportSourcingOption[];
  nameByUserId: Map<string, string>;
}> {
  const teammateIds = await findOrganisationTeammateUserIds(userId);
  let recruiterUsers =
    await findRecruiterEmailsByIds(teammateIds).lean<ImportRecruiterUser[]>();
  recruiterUsers = await filterOutClientUsers(recruiterUsers);

  if (recruiterUsers.length === 0) {
    recruiterUsers = [
      { _id: new mongoose.Types.ObjectId(userId), email: userEmail },
    ];
  }
  const recruiterUserIds = recruiterUsers.map((user) => user._id);

  const userHrs = await findUserHrNamesByUserIds(recruiterUserIds);
  const nameByUserId = new Map<string, string>();
  for (const hr of userHrs) {
    const id = hr.userId?.toString();
    if (!id) {
      continue;
    }
    const name = formatRecruiterName(hr);
    if (name) {
      nameByUserId.set(id, name);
    }
  }

  return {
    recruiterUserIds,
    sourcingOptions: buildSourcingOptions(
      recruiterUserIds,
      recruiterUsers,
      nameByUserId
    ),
    nameByUserId,
  };
}

const buildSourcingOptions = (
  recruiterUserIds: mongoose.Types.ObjectId[],
  recruiterUsers: ImportRecruiterUser[],
  nameByUserId: Map<string, string>
): ImportSourcingOption[] => {
  return recruiterUserIds
    .map((id) => {
      const idStr = id.toString();
      const user = recruiterUsers.find((u) => u._id.toString() === idStr);
      return {
        userId: idStr,
        name: nameByUserId.get(idStr) || user?.email?.split("@")[0] || idStr,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
};

const mapImportJobs = (
  rawJobs: Array<{
    _id: { toString(): string };
    added_by?: { toString(): string };
    organisationId?: { toString(): string };
    job_title?: string | null;
    job_code?: string | null;
    status?: string | null;
    job_location?: string | null;
    createdAt?: unknown;
    organizationProfileId?: unknown;
    organizationProfileIndex?: unknown;
    organizationProfileName?: unknown;
  }>,
  orgById: Map<string, ImportOrganisationDoc>,
  nameByUserId: Map<string, string>,
  sourcingOptions: ImportSourcingOption[],
  countMap: Map<string | undefined, number>
): ImportSourceJobRow[] => {
  return rawJobs.map((job) => {
    const addedById = job.added_by?.toString() || "";
    const organisation = orgById.get(job.organisationId?.toString() || "");
    const sourcedByName =
      nameByUserId.get(addedById) ||
      sourcingOptions.find((option) => option.userId === addedById)?.name ||
      "";
    const createdAt =
      job.createdAt instanceof Date
        ? job.createdAt.toISOString()
        : job.createdAt;

    return {
      _id: job._id.toString(),
      job_title: job.job_title,
      job_code: job.job_code,
      status: job.status,
      job_location: job.job_location,
      organizationProfileName: resolveProfileName(job, organisation),
      createdAt,
      candidateCount: countMap.get(job._id.toString()) ?? 0,
      sourcedBy: addedById ? { userId: addedById, name: sourcedByName } : null,
    };
  });
};

export async function findImportSourceJobs(params: {
  recruiterUserIds: mongoose.Types.ObjectId[];
  sourcingUserIds: string[];
  excludeJobId?: string;
  sourcingOptions: ImportSourcingOption[];
  nameByUserId: Map<string, string>;
}): Promise<{
  jobs: ImportSourceJobRow[];
  sourcingOptions: ImportSourcingOptionWithCount[];
}> {
  const {
    recruiterUserIds,
    sourcingUserIds,
    excludeJobId,
    sourcingOptions,
    nameByUserId,
  } = params;

  const baseJobQuery: Record<string, unknown> = {
    added_by: { $in: recruiterUserIds },
  };
  if (excludeJobId) {
    baseJobQuery._id = { $ne: excludeJobId };
  }

  const filteredOwnerIds =
    sourcingUserIds.length > 0
      ? recruiterUserIds.filter((id) => sourcingUserIds.includes(id.toString()))
      : recruiterUserIds;

  if (filteredOwnerIds.length === 0) {
    return {
      jobs: [],
      sourcingOptions: sourcingOptions.map((option) => ({
        ...option,
        jobCount: 0,
      })),
    };
  }

  const [ownerCountAgg, rawJobs] = await Promise.all([
    aggregateJobDescriptions<{ _id: unknown; count: number }>([
      { $match: baseJobQuery },
      { $group: { _id: "$added_by", count: { $sum: 1 } } },
    ]),
    findImportSourceJobRows(filteredOwnerIds, excludeJobId).lean<
      Parameters<typeof mapImportJobs>[0]
    >(),
  ]);

  const jobCountByOwner = new Map(
    ownerCountAgg.map((row) => [row._id?.toString(), row.count])
  );
  const sourcingOptionsWithCounts = sourcingOptions.map((option) => ({
    ...option,
    jobCount: jobCountByOwner.get(option.userId) ?? 0,
  }));

  const jobIds = rawJobs.map((job) => job._id);
  const orgIds = [
    ...new Set(
      rawJobs
        .map((job) => job.organisationId?.toString())
        .filter((id): id is string => Boolean(id))
    ),
  ];

  const [countAgg, organisations] = await Promise.all([
    aggregateJobApplications<{ _id: unknown; count: number }>([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: "$jobId", count: { $sum: 1 } } },
    ]),
    findOrganisationsByIds(orgIds).lean<
      Array<ImportOrganisationDoc & { _id: { toString(): string } }>
    >(),
  ]);

  const countMap = new Map(
    countAgg.map((row) => [row._id?.toString(), row.count])
  );
  const orgById = new Map(
    organisations.map((org) => [org._id.toString(), org])
  );

  return {
    jobs: mapImportJobs(
      rawJobs,
      orgById,
      nameByUserId,
      sourcingOptions,
      countMap
    ),
    sourcingOptions: sourcingOptionsWithCounts,
  };
}
