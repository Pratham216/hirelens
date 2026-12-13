import mongoose from "mongoose";
import { buildTalentPoolHasIdentityMatch } from "../utils/build-talent-pool-has-identity-match.util";
import { resolveTalentPoolRecruiterIds } from "./helpers/talent-pool-recruiters.helper";
import {
  aggregateJobApplications,
  countDocumentsJobApplications,
} from "./job-application.queries";
import {
  aggregateJobDescriptions,
  countDocumentsJobDescriptions,
  findJobIdsByAuthor,
  findLatestJobByAuthor,
  findTalentJobsByAuthorIds,
} from "./job-description.queries";
import { findOrganisationLeanById } from "./organisation.queries";
import { findUserHrLeanByUserId } from "./user-hr.queries";

const SHORTLISTED_STAGES = ["Shortlisted"];

const OFFER_STAGES = ["Joined", "Hired", "Quit"];

function sevenDaysAgo(): Date {
  const windowStart = new Date();
  windowStart.setDate(windowStart.getDate() - 7);
  return windowStart;
}

interface HrRecentJob {
  _id: string;
  candidates: number;
  [key: string]: unknown;
}

export interface HrDashboardData {
  jobCount: number;
  jobCountLast7Days: number;
  activeJobs: number;
  mostRecentJob: HrRecentJob | null;
  talentPoolCount: number;
  shortlistedCount: number;
  offersMadeCount: number;
  activeJobCountLast7Days: number;
  talentPoolLast7Days: number;
  shortlistedLast7Days: number;
  offersMadeLast7Days: number;
}

async function countHrTalentPool(
  userId: string
): Promise<{ total: number; last7Days: number }> {
  const recruiterIds = await resolveTalentPoolRecruiterIds(userId, undefined);
  const jobs = await findTalentJobsByAuthorIds(recruiterIds);
  const jobIds = jobs.map((job) => job._id);
  if (jobIds.length === 0) {
    return { total: 0, last7Days: 0 };
  }

  const identityMatch = {
    jobId: { $in: jobIds },
    ...buildTalentPoolHasIdentityMatch(),
  };

  const [total, last7Days] = await Promise.all([
    countDocumentsJobApplications(identityMatch),
    countDocumentsJobApplications({
      ...identityMatch,
      createdAt: { $gte: sevenDaysAgo() },
    }),
  ]);

  return { total, last7Days };
}

export async function findHrDashboardData(
  userId: string
): Promise<HrDashboardData> {
  const windowStart = sevenDaysAgo();
  const [
    jobCount,
    jobCountLast7Days,
    activeJobs,
    activeJobCountLast7Days,
    hrJobs,
    recentJobs,
    talentPool,
  ] = await Promise.all([
    countDocumentsJobDescriptions({
      added_by: userId,
      status: { $ne: "drafted" },
    }),
    countDocumentsJobDescriptions({
      added_by: userId,
      status: { $ne: "drafted" },
      createdAt: { $gte: windowStart },
    }),
    countDocumentsJobDescriptions({
      added_by: userId,
      status: "active",
    }),
    countDocumentsJobDescriptions({
      added_by: userId,
      updatedAt: { $gte: windowStart },
      status: "active",
    }),
    findJobIdsByAuthor(userId),
    findLatestJobByAuthor(userId).lean<
      Array<Record<string, unknown> & { _id: { toString(): string } }>
    >(),
    countHrTalentPool(userId),
  ]);

  const jobIds = hrJobs.map((job) => job._id);
  const recentJobId = recentJobs.length > 0 ? recentJobs[0]._id : null;
  const [
    shortlistedCount,
    shortlistedLast7Days,
    offersMadeCount,
    offersMadeLast7Days,
    candidatesInRecentJob,
  ] = await Promise.all([
    jobIds.length > 0
      ? countDocumentsJobApplications({
          jobId: { $in: jobIds },
          stage: { $in: SHORTLISTED_STAGES },
        })
      : Promise.resolve(0),
    jobIds.length > 0
      ? countDocumentsJobApplications({
          jobId: { $in: jobIds },
          stage: { $in: SHORTLISTED_STAGES },
          updatedAt: { $gte: windowStart },
        })
      : Promise.resolve(0),
    jobIds.length > 0
      ? countDocumentsJobApplications({
          jobId: { $in: jobIds },
          stage: { $in: OFFER_STAGES },
        })
      : Promise.resolve(0),
    jobIds.length > 0
      ? countDocumentsJobApplications({
          jobId: { $in: jobIds },
          stage: { $in: OFFER_STAGES },
          updatedAt: { $gte: windowStart },
        })
      : Promise.resolve(0),
    recentJobId
      ? countDocumentsJobApplications({ jobId: recentJobId })
      : Promise.resolve(0),
  ]);

  const mostRecentJob: HrRecentJob | null =
    recentJobs.length > 0
      ? {
          ...recentJobs[0],
          _id: String(recentJobs[0]._id),
          candidates: candidatesInRecentJob,
        }
      : null;

  return {
    jobCount,
    jobCountLast7Days,
    activeJobs,
    mostRecentJob,
    talentPoolCount: talentPool.total,
    shortlistedCount,
    offersMadeCount,
    activeJobCountLast7Days,
    talentPoolLast7Days: talentPool.last7Days,
    shortlistedLast7Days,
    offersMadeLast7Days,
  };
}

interface JobProgressRow {
  jobId: string;
  jobTitle: string;
  jobCode: string;
  total: number;
  unreviewed: number;
  shortlisted: number;
}

interface NewCandidateRow {
  candidateId: string;
  jobId: string;
  name: string;
  jobTitle: string;
  score: number | null;
  appliedAt: string;
}

export interface DashboardAnalytics {
  jobProgress: JobProgressRow[];
  newCandidates: NewCandidateRow[];
  unreviewedTotal: number;
}

const JOB_PROGRESS_LIMIT = 6;
const NEW_CANDIDATES_LIMIT = 6;

interface ActiveJobLean {
  _id: mongoose.Types.ObjectId;
  job_title?: string;
  job_code?: string | null;
}

async function findActiveJobsForProgress(
  userId: string
): Promise<ActiveJobLean[]> {
  return await aggregateJobDescriptions<ActiveJobLean>([
    {
      $match: {
        added_by: new mongoose.Types.ObjectId(userId),
        status: "active",
      },
    },
    { $sort: { createdAt: -1 } },
    { $limit: JOB_PROGRESS_LIMIT },
    { $project: { job_title: 1, job_code: 1 } },
  ]);
}

async function findJobProgress(
  jobs: ActiveJobLean[]
): Promise<JobProgressRow[]> {
  if (jobs.length === 0) {
    return [];
  }
  const counts = await aggregateJobApplications<{
    _id: mongoose.Types.ObjectId;
    total: number;
    unreviewed: number;
    shortlisted: number;
  }>([
    { $match: { jobId: { $in: jobs.map((job) => job._id) } } },
    {
      $group: {
        _id: "$jobId",
        total: { $sum: 1 },
        unreviewed: { $sum: { $cond: [{ $eq: ["$isOpened", true] }, 0, 1] } },
        shortlisted: {
          $sum: { $cond: [{ $in: ["$stage", SHORTLISTED_STAGES] }, 1, 0] },
        },
      },
    },
  ]);
  const byJob = new Map(counts.map((row) => [String(row._id), row]));
  return jobs.map((job) => {
    const row = byJob.get(String(job._id));
    return {
      jobId: String(job._id),
      jobTitle: job.job_title || "Untitled job",
      jobCode: job.job_code || "",
      total: row?.total ?? 0,
      unreviewed: row?.unreviewed ?? 0,
      shortlisted: row?.shortlisted ?? 0,
    };
  });
}

async function findNewCandidates(
  jobIds: mongoose.Types.ObjectId[]
): Promise<{ rows: NewCandidateRow[]; total: number }> {
  const match = { jobId: { $in: jobIds }, isOpened: { $ne: true } };
  const [rows, total] = await Promise.all([
    aggregateJobApplications<{
      _id: mongoose.Types.ObjectId;
      jobId: mongoose.Types.ObjectId;
      firstName?: string;
      lastName?: string;
      screeningScore?: number | null;
      isGraded?: boolean;
      createdAt?: Date;
      job?: { job_title?: string };
    }>([
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $limit: NEW_CANDIDATES_LIMIT },
      {
        $lookup: {
          from: "jobdescriptions",
          localField: "jobId",
          foreignField: "_id",
          as: "job",
          pipeline: [{ $project: { job_title: 1 } }],
        },
      },
      { $unwind: { path: "$job", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          jobId: 1,
          firstName: 1,
          lastName: 1,
          screeningScore: 1,
          isGraded: { $ne: [{ $ifNull: ["$cvGrading", null] }, null] },
          createdAt: 1,
          job: 1,
        },
      },
    ]),
    countDocumentsJobApplications(match),
  ]);
  return {
    total,
    rows: rows.map((row) => ({
      candidateId: String(row._id),
      jobId: String(row.jobId),
      name:
        [row.firstName, row.lastName].filter(Boolean).join(" ").trim() ||
        "Unnamed candidate",
      jobTitle: row.job?.job_title || "",
      score:
        row.isGraded && typeof row.screeningScore === "number"
          ? row.screeningScore
          : null,
      appliedAt: row.createdAt ? row.createdAt.toISOString() : "",
    })),
  };
}

export async function findDashboardAnalytics(
  userId: string
): Promise<DashboardAnalytics> {
  const hrJobs = await findJobIdsByAuthor(userId);
  const jobIds = hrJobs.map((job) => job._id);
  if (jobIds.length === 0) {
    return { jobProgress: [], newCandidates: [], unreviewedTotal: 0 };
  }
  const [activeJobs, newCandidates] = await Promise.all([
    findActiveJobsForProgress(userId),
    findNewCandidates(jobIds),
  ]);
  return {
    jobProgress: await findJobProgress(activeJobs),
    newCandidates: newCandidates.rows,
    unreviewedTotal: newCandidates.total,
  };
}

export interface HrProfileContext {
  role: string | undefined;
  organisationId: string;
  organisation: Record<string, unknown> & {
    organizationProfiles: Record<string, unknown>[];
  };
}

export async function findHrProfileContext(
  userId: string
): Promise<HrProfileContext> {
  const userHr = await findUserHrLeanByUserId(userId, "role organisationId")
    .lean<{ role?: string; organisationId: unknown }>()
    .orFail();
  const organisation = await findOrganisationLeanById(userHr.organisationId)
    .lean<Record<string, unknown>>()
    .orFail();
  const profiles = Array.isArray(organisation.organizationProfiles)
    ? (organisation.organizationProfiles as Record<string, unknown>[]).map(
        (profile) => ({ ...profile })
      )
    : [];
  return {
    role: userHr.role,
    organisationId: String(userHr.organisationId),
    organisation: { ...organisation, organizationProfiles: profiles },
  };
}

export async function findHrOrganisationSnapshot(
  organisationId: string
): Promise<Record<string, unknown> | null> {
  const organisation = await findOrganisationLeanById(
    organisationId
  ).lean<Record<string, unknown> | null>();
  return organisation ?? null;
}

