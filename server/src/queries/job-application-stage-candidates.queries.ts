import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";
import type mongoose from "mongoose";
import type { PipelineStage } from "mongoose";
import { JobDescription } from "../model/job-description.model";
import type { CountBucket } from "./cross-model/aggregation-fragments.queries";
import {
  mergeBucketsInto,
  splitLocationTokensExpression,
} from "./cross-model/aggregation-fragments.queries";
import { buildNameEmailSearchOr } from "./cross-model/search-clauses.queries";
import { aggregateJobApplications } from "./job-application.queries";
import { findJobIdsByAuthorTitle } from "./job-description.queries";

const INTERVIEW_GROUP_STAGES = ["Shortlisted"] as const;

const INTERVIEW_GROUP_DISPLAY_STAGES = ["Shortlisted"] as const;

const QUIT_REASON_STAGES = new Set(["Laid Off", "Left", "Not Joined"]);

const STANDARD_STAGES = new Set([
  "Hired",
  "Joined",
  "Quit",
  "Shortlisted",
]);

function expandInterviewStageSelection(selected: string[]): string[] {
  return Array.from(new Set(selected));
}

export function getStagesToFilter(
  group: string,
  stagesQuery?: string
): string[] {
  if (group === "offers-made") {
    if (stagesQuery && stagesQuery !== "All") {
      return stagesQuery
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return ["Hired", "Joined", "Quit"];
  }

  if (stagesQuery && stagesQuery !== "All") {
    const selected = stagesQuery
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return expandInterviewStageSelection(selected);
  }
  return [...INTERVIEW_GROUP_STAGES];
}

function buildStageConditions(
  stagesToFilter: string[]
): Record<string, unknown> | null {
  const standardStages = stagesToFilter.filter((s) => STANDARD_STAGES.has(s));
  const selectedQuitReasons = stagesToFilter.filter((s) =>
    QUIT_REASON_STAGES.has(s)
  );

  if (selectedQuitReasons.length === 0) {
    return { stage: { $in: stagesToFilter } };
  }

  const conditions: Record<string, unknown>[] = [];
  const nonQuitStages = standardStages.filter((s) => s !== "Quit");
  if (nonQuitStages.length > 0) {
    conditions.push({ stage: { $in: nonQuitStages } });
  }
  conditions.push({
    stage: "Quit",
    rejectReason: { $in: selectedQuitReasons },
  });
  if (standardStages.includes("Quit")) {
    conditions.push({ stage: "Quit" });
  }
  return { $or: conditions };
}

async function buildStageSearchOrConditions(
  userId: string,
  search: string
): Promise<Record<string, unknown>[]> {
  const matchingJobs = await findJobIdsByAuthorTitle(userId, search);
  const searchJobIds = matchingJobs.map(
    (j) => j._id as mongoose.Types.ObjectId
  );
  const conditions: Record<string, unknown>[] = buildNameEmailSearchOr(search, [
    "phoneNumber",
  ]);
  if (searchJobIds.length > 0) {
    conditions.push({ jobId: { $in: searchJobIds } });
  }
  return conditions;
}

export async function buildStageCandidatesMatchStage(
  userId: string,
  search: string,
  hrJobIds: unknown[],
  stagesToFilter: string[],
  favoriteEmails?: string[]
): Promise<Record<string, unknown>> {
  const matchStage: Record<string, unknown> = { jobId: { $in: hrJobIds } };

  if (favoriteEmails && favoriteEmails.length > 0) {
    matchStage.email = { $in: favoriteEmails };
  }

  const stageCondition = buildStageConditions(stagesToFilter);
  if (stageCondition?.$or) {
    matchStage.$or = stageCondition.$or;
  } else if (stageCondition?.stage) {
    matchStage.stage = stageCondition.stage;
  }

  if (!search) {
    return matchStage;
  }

  const searchConditions = await buildStageSearchOrConditions(userId, search);
  if (matchStage.$or) {
    const { $or: stageOr, ...withoutStageOr } = matchStage;
    return {
      ...withoutStageOr,
      $and: [{ $or: stageOr }, { $or: searchConditions }],
    };
  }
  matchStage.$or = searchConditions;

  return matchStage;
}

function applyCompanyFilterToJobsQuery(
  filteredJobsQuery: Record<string, unknown>,
  companyFilter: string[]
): void {
  if (companyFilter.length === 0) {
    return;
  }
  const trimmedCompanies = companyFilter.map((cf) => cf.trim());
  const namedCompanies = trimmedCompanies.filter((cf) => cf !== "");
  if (namedCompanies.length === 0) {
    filteredJobsQuery.$or = [
      { organizationProfileName: { $in: [null, ""] } },
      { organizationProfileName: { $exists: false } },
    ];
    return;
  }
  const companyRegexString = namedCompanies
    .map((comp) => `^\\s*${escapeRegExp(comp)}\\s*$`)
    .join("|");
  if (trimmedCompanies.some((cf) => cf === "")) {
    filteredJobsQuery.$or = [
      { organizationProfileName: new RegExp(companyRegexString, "i") },
      { organizationProfileName: { $in: [null, ""] } },
      { organizationProfileName: { $exists: false } },
    ];
    return;
  }
  filteredJobsQuery.organizationProfileName = new RegExp(
    companyRegexString,
    "i"
  );
}

export function buildFilteredJobsQuery(params: {
  userId: string;
  companyFilter: string[];
  locationFilter: string[];
}): Record<string, unknown> {
  const { userId, companyFilter, locationFilter } = params;
  const filteredJobsQuery: Record<string, unknown> = { added_by: userId };
  applyCompanyFilterToJobsQuery(filteredJobsQuery, companyFilter);
  if (locationFilter.length > 0) {
    const locationRegexString = locationFilter
      .map((loc) => `(^|,)\\s*${escapeRegExp(loc.trim())}\\s*(,|$)`)
      .join("|");
    filteredJobsQuery.job_location = new RegExp(locationRegexString, "i");
  }
  return filteredJobsQuery;
}

interface JobForCounts {
  organizationProfileName?: string | null;
  job_location?: string | null;
}

function initializeCounts(
  allHrJobs: JobForCounts[],
  group: string
): {
  companyCounts: Record<string, number>;
  locationCounts: Record<string, number>;
  finalStageCounts: Record<string, number>;
} {
  const companyCounts: Record<string, number> = {};
  const locationCounts: Record<string, number> = {};
  const finalStageCounts: Record<string, number> = {};

  for (const job of allHrJobs) {
    const company = (job.organizationProfileName || "").trim();
    companyCounts[company] = 0;
    if (job.job_location) {
      const locs = job.job_location
        .split(",")
        .map((l: string) => l.trim())
        .filter(Boolean);
      for (const loc of locs) {
        locationCounts[loc] = 0;
      }
    }
  }

  if (group === "offers-made") {
    finalStageCounts.Hired = 0;
    finalStageCounts.Joined = 0;
    finalStageCounts.Quit = 0;
  } else if (group === "shortlisted") {
    for (const stage of INTERVIEW_GROUP_DISPLAY_STAGES) {
      finalStageCounts[stage] = 0;
    }
  }

  return { companyCounts, locationCounts, finalStageCounts };
}

function getExactKey(
  record: Record<string, number>,
  searchKey: string
): string | null {
  const lowerSearch = searchKey.trim().toLowerCase();
  for (const key of Object.keys(record)) {
    if (key.trim().toLowerCase() === lowerSearch) {
      return key;
    }
  }
  return null;
}

export interface FacetJob {
  _id: mongoose.Types.ObjectId;
  organizationProfileName?: string | null;
  job_location?: string | null;
}

function locationTokensExpr(): Record<string, unknown> {
  return splitLocationTokensExpression("$job.job_location");
}

function buildStageMatch(
  requireStageIn?: string[]
): Record<string, unknown> | null {
  if (!requireStageIn || requireStageIn.length === 0) {
    return null;
  }
  return { stage: { $in: requireStageIn } };
}

function narrowJobsByCompanyAndLocation(
  allHrJobs: FacetJob[],
  companyFilter: string[],
  locationFilter: string[]
): Set<string> | null {
  if (companyFilter.length === 0 && locationFilter.length === 0) {
    return null;
  }
  const companies = new Set(companyFilter.map((c) => c.trim().toLowerCase()));
  const locations = new Set(
    locationFilter.map((l) => l.toLowerCase()).filter((l) => l.length > 0)
  );
  const allowed = new Set<string>();
  for (const job of allHrJobs) {
    const company = (job.organizationProfileName ?? "").trim().toLowerCase();
    if (
      (companies.size === 0 || companies.has(company)) &&
      (locations.size === 0 ||
        (job.job_location ?? "")
          .split(",")
          .some((t) => locations.has(t.trim().toLowerCase())))
    ) {
      allowed.add(String(job._id));
    }
  }
  return allowed;
}

function buildJoinedBaseStages(
  countMatchStage: Record<string, unknown>
): PipelineStage[] {
  return [
    { $match: countMatchStage },
    {
      $lookup: {
        from: JobDescription.collection.name,
        localField: "jobId",
        foreignField: "_id",
        as: "job",
      },
    },
    { $unwind: { path: "$job", preserveNullAndEmptyArrays: false } },
    {
      $addFields: {
        job: {
          organizationProfileName: "$job.organizationProfileName",
          job_location: "$job.job_location",
        },
        locationTokens: locationTokensExpr(),
      },
    },
  ] as PipelineStage[];
}

function buildCompanyPipeline(stagesToFilter: string[]): PipelineStage[] {
  const match = buildStageMatch(stagesToFilter);
  return [
    ...(match ? [{ $match: match }] : []),
    {
      $group: {
        _id: {
          $trim: {
            input: { $ifNull: ["$job.organizationProfileName", ""] },
          },
        },
        count: { $sum: 1 },
      },
    },
  ] as PipelineStage[];
}

function buildLocationPipeline(stagesToFilter: string[]): PipelineStage[] {
  const match = buildStageMatch(stagesToFilter);
  return [
    ...(match ? [{ $match: match }] : []),
    {
      $unwind: { path: "$locationTokens", preserveNullAndEmptyArrays: false },
    },
    { $group: { _id: "$locationTokens", count: { $sum: 1 } } },
  ] as PipelineStage[];
}

function buildStagePipeline(): PipelineStage[] {
  return [{ $group: { _id: "$stage", count: { $sum: 1 } } }] as PipelineStage[];
}

function buildQuitReasonPipeline(): PipelineStage[] {
  return [
    { $match: { stage: "Quit" } },
    { $match: { rejectReason: { $type: "array" } } },
    { $unwind: { path: "$rejectReason", preserveNullAndEmptyArrays: false } },
    {
      $match: {
        rejectReason: { $in: Array.from(QUIT_REASON_STAGES) },
      },
    },
    { $group: { _id: "$rejectReason", count: { $sum: 1 } } },
  ] as PipelineStage[];
}

function mergeStageBucketCounts(
  target: Record<string, number>,
  buckets: CountBucket[]
): void {
  mergeBucketsInto(target, buckets, (id) => {
    const raw = (typeof id === "string" ? id : "").trim();
    if (!raw) {
      return null;
    }
    return getExactKey(target, raw) || raw;
  });
}

function resolveScopedJobIds(
  allHrJobs: FacetJob[],
  companyFilter: string[],
  locationFilter: string[]
): mongoose.Types.ObjectId[] | null {
  const allowedJobIds = narrowJobsByCompanyAndLocation(
    allHrJobs,
    companyFilter,
    locationFilter
  );
  if (allowedJobIds && allowedJobIds.size === 0) {
    return null;
  }
  const scopedHrJobs = allowedJobIds
    ? allHrJobs.filter((job) => allowedJobIds.has(String(job._id)))
    : allHrJobs;
  return scopedHrJobs.map((job) => job._id);
}

async function buildFacetBaseStages(params: {
  userId: string;
  search: string;
  jobIds: mongoose.Types.ObjectId[] | null;
  countStages: string[];
  favoriteEmails: string[] | undefined;
}): Promise<PipelineStage[] | null> {
  if (!params.jobIds || params.jobIds.length === 0) {
    return null;
  }
  const countMatchStage = await buildStageCandidatesMatchStage(
    params.userId,
    params.search,
    params.jobIds,
    params.countStages,
    params.favoriteEmails
  );
  return buildJoinedBaseStages(countMatchStage);
}

export async function buildStageFacetCounts(params: {
  userId: string;
  search: string;
  group: string;
  allHrJobs: FacetJob[];
  companyFilter: string[];
  locationFilter: string[];
  stagesToFilter: string[];
  favoriteEmails: string[] | undefined;
}): Promise<{
  companyCounts: Record<string, number>;
  locationCounts: Record<string, number>;
  finalStageCounts: Record<string, number>;
}> {
  const {
    userId,
    search,
    group,
    allHrJobs,
    companyFilter,
    locationFilter,
    stagesToFilter,
    favoriteEmails,
  } = params;

  const { companyCounts, locationCounts, finalStageCounts } = initializeCounts(
    allHrJobs,
    group
  );

  const countStages =
    group === "offers-made"
      ? ["Hired", "Joined", "Quit"]
      : [...INTERVIEW_GROUP_STAGES];
  const includeStageBuckets =
    group === "offers-made" || group === "shortlisted";
  const includeQuitReasonBuckets = group === "offers-made";

  const companyJobIds = resolveScopedJobIds(allHrJobs, [], locationFilter);
  const locationJobIds = resolveScopedJobIds(allHrJobs, companyFilter, []);
  const stageJobIds = resolveScopedJobIds(
    allHrJobs,
    companyFilter,
    locationFilter
  );

  const [companyBase, locationBase, stageBase] = await Promise.all([
    buildFacetBaseStages({
      userId,
      search,
      jobIds: companyJobIds,
      countStages,
      favoriteEmails,
    }),
    buildFacetBaseStages({
      userId,
      search,
      jobIds: locationJobIds,
      countStages,
      favoriteEmails,
    }),
    buildFacetBaseStages({
      userId,
      search,
      jobIds: stageJobIds,
      countStages,
      favoriteEmails,
    }),
  ]);

  const [company, location, stage, quitReason] = await Promise.all([
    companyBase
      ? aggregateJobApplications<CountBucket>([
          ...companyBase,
          ...buildCompanyPipeline(stagesToFilter),
        ])
      : Promise.resolve([] as CountBucket[]),
    locationBase
      ? aggregateJobApplications<CountBucket>([
          ...locationBase,
          ...buildLocationPipeline(stagesToFilter),
        ])
      : Promise.resolve([] as CountBucket[]),
    includeStageBuckets && stageBase
      ? aggregateJobApplications<CountBucket>([
          ...stageBase,
          ...buildStagePipeline(),
        ])
      : Promise.resolve([] as CountBucket[]),
    includeQuitReasonBuckets && stageBase
      ? aggregateJobApplications<CountBucket>([
          ...stageBase,
          ...buildQuitReasonPipeline(),
        ])
      : Promise.resolve([] as CountBucket[]),
  ]);

  mergeStageBucketCounts(companyCounts, company ?? []);
  mergeStageBucketCounts(locationCounts, location ?? []);
  mergeStageBucketCounts(finalStageCounts, stage ?? []);
  mergeStageBucketCounts(finalStageCounts, quitReason ?? []);

  return { companyCounts, locationCounts, finalStageCounts };
}
