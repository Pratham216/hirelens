import { CLIENT_PIPELINE_STAGES } from "@constants/client-pipeline-stages";
import type {
  GetJobDetailsBody,
  GetJobDetailsFacetsBody,
  JobDetailsFacetsResponse,
  JobDetailsResponse,
} from "@hirelens/contracts/rest-jobs";
import mongoose, { type PipelineStage } from "mongoose";
import { compareCompanyProfileIds } from "../utils/company-profile-access.util";
import {
  hiringStageDisplayGroupIdExpression,
  matchRejectReasonClassifiableStage,
} from "../utils/expand-hiring-stages-for-filter.util";
import { parsePagination } from "../utils/pagination.util";
import {
  bucketsToRows,
  type CountBucket,
} from "./cross-model/aggregation-fragments.queries";
import { findFavoriteEmailsForRecruiterFamily } from "./helpers/recruiter-family-favorites.helper";
import { aggregateJobApplications } from "./job-application.queries";
import {
  applyAllowedStagesToMatch,
  buildEffectiveExperienceAddFields,
  buildFilterQuery,
  JOB_DETAILS_FILTER_PROJECTION,
  type JobDetailsFilters,
} from "./job-application-job-details-filters.queries";
import {
  buildJobWithScreeningData,
  buildSortStage,
  formatJobDetailsFacets,
  formatJobDetailsResponse,
  type JobDetailsFacetRows,
  resolveExperienceSortStage,
} from "./job-application-job-details-response.queries";
import { findJobWithOrgById } from "./job-description.queries";
import { assertRecruiterCanReadJob } from "./job-read-access.queries";
import { findUserHrClientScope, findUserHrOrgScope } from "./user-hr.queries";

const buildSalaryAddFields = (): PipelineStage => {
  return {
    $addFields: {
      currentSalaryNumeric: { $ifNull: ["$currentSalaryNumeric", 0] },
      expectedSalaryNumeric: { $ifNull: ["$expectedSalaryNumeric", 0] },
    },
  };
};

const buildBaseAggregationStages = (
  job_id: string,
  allowedStages?: string[]
): PipelineStage[] => {
  const matchQuery: Record<string, unknown> = {
    jobId: new mongoose.Types.ObjectId(job_id),
  };
  applyAllowedStagesToMatch(matchQuery, allowedStages);
  return [
    { $match: matchQuery },
    JOB_DETAILS_FILTER_PROJECTION,
    buildEffectiveExperienceAddFields(),

    buildSalaryAddFields(),
    {
      $addFields: {
        aiInterviewSummarySort: { $ifNull: ["$aiInterviewSummary", 0] },
      },
    } as PipelineStage,
  ];
};

export interface JobExportPipelineInput {
  jobId: string;
  filters?: JobDetailsFilters;
  stageFilter?: string | null;
  idList?: string[] | null;
}

export const buildJobExportMatchPipeline = (
  input: JobExportPipelineInput
): PipelineStage[] => {
  const { jobId, filters, stageFilter, idList } = input;
  if (idList?.length) {
    return [
      {
        $match: {
          jobId: new mongoose.Types.ObjectId(jobId),
          ...(stageFilter ? { stage: stageFilter } : {}),
          _id: { $in: idList.map((v) => new mongoose.Types.ObjectId(v)) },
        },
      },
      { $sort: { screeningScore: -1, createdAt: 1, _id: 1 } },
    ];
  }

  const baseFilterQuery = buildFilterQuery(jobId, filters || {});
  const query = {
    ...baseFilterQuery,
    ...(stageFilter ? { stage: stageFilter } : {}),
  };

  return [
    { $match: { jobId: new mongoose.Types.ObjectId(jobId) } },
    buildEffectiveExperienceAddFields(),
    buildSalaryAddFields(),
    { $match: query },
    { $sort: { screeningScore: -1, createdAt: 1, _id: 1 } },
  ];
};

export function streamJobExportRows(
  pipeline: PipelineStage[],
  batchSize = 100
) {
  return aggregateJobApplications(pipeline).cursor({ batchSize });
}

const CANDIDATE_TYPE_GROUP_ID = {
  $cond: [
    {
      $or: [
        { $eq: ["$isImported", true] },
        { $eq: ["$sourcedFrom", "Job Import"] },
      ],
    },
    "Imported",
    {
      $cond: [
        { $eq: ["$isBulkUploadApplication", true] },
        "Uploaded",
        "Incoming Leads",
      ],
    },
  ],
};

const JOB_DETAILS_PAGE_PROJECTION = {
  jobId: 1,
  candidateUserId: 1,
  isBulkUploadApplication: 1,
  sourcedFrom: 1,
  isImported: 1,
  needsManualReview: 1,
  firstName: 1,
  middleName: 1,
  lastName: 1,
  email: 1,
  phoneNumber: 1,
  gender: 1,
  currentDesignation: 1,
  currentEmployer: 1,
  experienceDetails: 1,
  resumeParsedData: {
    resume: {
      WorkExperience: 1,
      Internships: 1,
      Education: 1,
      About: {
        TotalWorkExperience: 1,
      },
    },
  },
  yearsOfExperience: 1,
  monthsOfExperience: 1,
  stage: 1,
  stageHistory: 1,
  screeningScore: 1,
  cvGrading: 1,
  aiInterviewSummary: 1,
  screeningQuestions: 1,
  isOpened: 1,
  createdAt: 1,
  updatedAt: 1,
  rejectReason: 1,
  comments: 1,
};

interface JobAggregationScope {
  job_id: string;
  filters: JobDetailsFilters;
  allowedStages?: string[];
  favoriteEmails?: string[];
}

const buildScopedFilterQuery = (
  scope: JobAggregationScope,
  exclude: string[] = []
): Record<string, unknown> => {
  const query = buildFilterQuery(
    scope.job_id,
    scope.filters,
    exclude,
    scope.allowedStages
  ) as Record<string, unknown>;
  return scope.favoriteEmails === undefined
    ? query
    : { ...query, email: { $in: scope.favoriteEmails } };
};

const findJobDetailsPageRows = async (
  scope: JobAggregationScope,
  sortStage: Record<string, 1 | -1>,
  skip: number,
  limit: number
): Promise<{ candidatesData: unknown[]; totalCount: number }> => {
  const baseStages = buildBaseAggregationStages(
    scope.job_id,
    scope.allowedStages
  );
  const fullQuery = buildScopedFilterQuery(scope);
  const [pageIds, totalCountResult] = await Promise.all([
    aggregateJobApplications<{ _id: mongoose.Types.ObjectId }>([
      ...baseStages,
      { $match: fullQuery },
      { $sort: { ...resolveExperienceSortStage(sortStage), _id: 1 } },
      { $skip: skip },
      { $limit: limit },
      { $project: { _id: 1 } },
    ]),
    aggregateJobApplications<{ total: number }>([
      ...baseStages,
      { $match: fullQuery },
      { $count: "total" },
    ]),
  ]);
  const ids = pageIds.map((row) => row._id);
  const rows =
    ids.length === 0
      ? []
      : await aggregateJobApplications<{ _id: mongoose.Types.ObjectId }>([
          {
            $match: {
              _id: { $in: ids },
              jobId: new mongoose.Types.ObjectId(scope.job_id),
            },
          },
          { $project: JOB_DETAILS_PAGE_PROJECTION },
        ]);
  const rowsById = new Map(rows.map((row) => [String(row._id), row]));
  return {
    candidatesData: ids.flatMap((id) => rowsById.get(String(id)) ?? []),
    totalCount: totalCountResult[0]?.total ?? 0,
  };
};

const findJobDetailsFacetRows = async (
  scope: JobAggregationScope
): Promise<JobDetailsFacetRows> => {
  const { job_id, filters, allowedStages } = scope;
  const queryExcludingSource = buildScopedFilterQuery(scope, ["source"]);
  const queryExcludingStage = buildScopedFilterQuery(scope, ["stage"]);
  const baseStages = buildBaseAggregationStages(job_id, allowedStages);

  const [filteredHiringStages, filteredTypes, globalResults] =
    await Promise.all([
      aggregateJobApplications<{ _id: string; count: number }>([
        ...baseStages,
        { $match: queryExcludingStage },
        matchRejectReasonClassifiableStage(),
        {
          $group: {
            _id: hiringStageDisplayGroupIdExpression(),
            count: { $sum: 1 },
          },
        },
      ]),
      aggregateJobApplications<{ _id: string; count: number }>([
        ...baseStages,
        { $match: queryExcludingSource },
        {
          $group: {
            _id: CANDIDATE_TYPE_GROUP_ID,
            count: { $sum: 1 },
          },
        },
      ]),
      runGlobalAggregations({
        job_id,
        filters,
        queryExcludingSource,
        allowedStages,
      }),
    ]);

  const {
    hiringStageCountsGlobal,
    candidateTypeCountsGlobal,
    locationFacets,
    filteredNewCountResult,
    globalNewCountResult,
  } = globalResults;

  filteredTypes.push({
    _id: "New",
    count: filteredNewCountResult[0]?.total ?? 0,
  });
  candidateTypeCountsGlobal.push({
    _id: "New",
    count: globalNewCountResult[0]?.total ?? 0,
  });

  return {
    hiringStageCountsGlobal,
    candidateTypeCountsGlobal,
    locationFacets,
    filteredHiringStages,
    filteredTypes,
  };
};

const runGlobalAggregations = async (params: {
  job_id: string;
  filters: JobDetailsFilters;
  queryExcludingSource: Record<string, unknown>;
  allowedStages?: string[];
}): Promise<{
  hiringStageCountsGlobal: Array<{ _id: string; count: number }>;
  candidateTypeCountsGlobal: Array<{ _id: string; count: number }>;
  locationFacets: Array<{ _id: string; count: number }>;
  filteredNewCountResult: Array<{ total: number }>;
  globalNewCountResult: Array<{ total: number }>;
}> => {
  const { job_id, allowedStages } = params;
  const clientMatchStage: Record<string, unknown> = {};
  applyAllowedStagesToMatch(clientMatchStage, allowedStages);
  const baseStages = buildBaseAggregationStages(job_id, allowedStages);

  const [stages, types, locations, filteredNew, globalNew] = await Promise.all([
    aggregateJobApplications<CountBucket>([
      ...baseStages,
      matchRejectReasonClassifiableStage(),
      {
        $group: {
          _id: hiringStageDisplayGroupIdExpression(),
          count: { $sum: 1 },
        },
      },
    ]),
    aggregateJobApplications<CountBucket>([
      ...baseStages,
      { $group: { _id: CANDIDATE_TYPE_GROUP_ID, count: { $sum: 1 } } },
    ]),
    aggregateJobApplications<CountBucket>([
      ...baseStages,
      { $group: { _id: "$currentLocation", count: { $sum: 1 } } },
    ]),
    aggregateJobApplications<{ total: number }>([
      ...baseStages,
      {
        $match: {
          ...params.queryExcludingSource,
          isOpened: { $ne: true },
        },
      },
      { $count: "total" },
    ]),
    aggregateJobApplications<{ total: number }>([
      ...baseStages,
      {
        $match: {
          isOpened: { $ne: true },
          ...clientMatchStage,
        },
      },
      { $count: "total" },
    ]),
  ]);
  return {
    hiringStageCountsGlobal: bucketsToRows(stages ?? [], (id) =>
      id === null || typeof id === "string" ? String(id) : null
    ),
    candidateTypeCountsGlobal: bucketsToRows(types ?? [], (id) =>
      typeof id === "string" ? id : null
    ),
    locationFacets: bucketsToRows(
      locations ?? [],
      (id) => (typeof id === "string" && id !== "" ? id : null),
      true
    ),
    filteredNewCountResult: filteredNew ?? [],
    globalNewCountResult: globalNew ?? [],
  };
};

function resolveJobProfileNameForAccess(
  job: {
    organizationProfileIndex?: number;
    organizationProfileName?: string | null;
    organisationId?: unknown;
  },
  jobOrganisation: {
    organization_name?: string | null;
    organizationProfiles?: Array<{ organization_name?: string | null }>;
  } | null
): string {
  return (
    job.organizationProfileName?.trim() ||
    jobOrganisation?.organization_name?.trim() ||
    ""
  );
}

async function assertClientCanAccessJob(
  userHr: {
    clientProfileName?: string | null;
    clientProfileId?: string | null;
  } | null,
  job: {
    added_by?: { toString(): string } | string;
    organisationId?:
      | {
          _id?: { toString(): string };
          toString?: () => string;
          organization_name?: string | null;
          organizationProfiles?: Array<{
            organization_name?: string | null;
          }>;
        }
      | string
      | null;
    organizationProfileId?: string | null;
    organizationProfileIndex?: number;
    organizationProfileName?: string | null;
  },
  userId: unknown
): Promise<{ allowed: true } | { allowed: false }> {
  const viewerScope = await findUserHrOrgScope(userId);
  const viewerOrgIds = [
    viewerScope?.organisationId,
    ...(viewerScope?.clientOrganisationIds || []),
  ]
    .map((id) => String(id || ""))
    .filter((id) => id.length > 0);
  const jobOrgId =
    typeof job.organisationId === "string"
      ? job.organisationId
      : job.organisationId?._id?.toString() ||
        job.organisationId?.toString?.() ||
        "";
  if (!viewerOrgIds.includes(jobOrgId)) {
    return { allowed: false };
  }

  const idAccess = compareCompanyProfileIds(
    userHr?.clientProfileId,
    job.organizationProfileId
  );
  if (idAccess !== null) {
    return { allowed: idAccess };
  }

  const clientProfileName = userHr?.clientProfileName?.trim();
  if (!clientProfileName) {
    return { allowed: false };
  }

  const rawOrg = job.organisationId;
  const jobOrganisation =
    typeof rawOrg === "object" && rawOrg !== null ? rawOrg : null;
  const jobProfileName = resolveJobProfileNameForAccess(job, jobOrganisation);
  if (jobProfileName !== clientProfileName) {
    return { allowed: false };
  }

  return { allowed: true };
}

interface JobDetailsScreeningSource {
  organizationProfileId?: string | null;
  organisationId?: {
    organization_name?: string | null;
    profilePicture?: string;
    organizationProfiles?: Array<{ organization_name?: string | null }>;
  } | null;
  organizationProfileName?: string | null;
  organizationProfileIndex?: number;
  screeningQuestions?: {
    preDefined?: string[];
    custom?: { question: string; type: string; options: string[] }[];
    skillWeightages?: unknown;
    languagePreference?: unknown;
    aiCustomQuestions?: unknown[];
  };
  aiInterviewEnabled?: boolean;
  added_by?: { toString(): string } | string;
  [key: string]: unknown;
}

interface JobDetailsViewer {
  jobId: string;
  userId: unknown;
  userEmail?: string;
  favoritesOnly?: boolean;
}

const JOB_DETAILS_MAX_PAGE_SIZE = 100;
const CLIENT_KANBAN_MAX_PAGE_SIZE = 500;

async function resolveJobDetailsAccess(jobId: string, userId: unknown) {
  const [job, userHr] = await Promise.all([
    findJobWithOrgById(jobId).lean<JobDetailsScreeningSource | null>().orFail(),
    findUserHrClientScope(userId),
  ]);

  const isClient = userHr?.role === "client";

  if (isClient) {
    const access = await assertClientCanAccessJob(userHr, job, userId);
    if (!access.allowed) {
      await findJobWithOrgById("000000000000000000000000").orFail();
    }
  } else {
    await assertRecruiterCanReadJob(job, userId);
  }

  return {
    job,
    isClient,
    allowedStages: isClient
      ? [...CLIENT_PIPELINE_STAGES, "Rejected"]
      : undefined,
  };
}

const parseJobDetailsFilters = (filters: unknown): JobDetailsFilters =>
  filters && typeof filters === "object" ? (filters as JobDetailsFilters) : {};

const resolveFavoriteEmails = async (
  viewer: JobDetailsViewer
): Promise<string[] | undefined> =>
  viewer.favoritesOnly === true
    ? await findFavoriteEmailsForRecruiterFamily(
        String(viewer.userId),
        viewer.userEmail
      )
    : undefined;

export async function findJobDetails(
  input: GetJobDetailsBody & JobDetailsViewer
): Promise<JobDetailsResponse> {
  const { jobId, userId } = input;

  const sort =
    input.sort &&
    typeof input.sort === "object" &&
    typeof (input.sort as { field?: unknown }).field === "string"
      ? (input.sort as { field: string; order: "asc" | "desc"; id?: string })
      : { field: "createdAt", order: "desc" as const };
  if (sort.order !== "asc" && sort.order !== "desc") {
    sort.order = "desc";
  }

  const [{ job, isClient, allowedStages }, favoriteEmails] = await Promise.all([
    resolveJobDetailsAccess(jobId, userId),
    resolveFavoriteEmails(input),
  ]);

  const { page, limit, skip } = parsePagination(input, {
    page: 1,
    limit: 50,
    maxLimit: isClient
      ? CLIENT_KANBAN_MAX_PAGE_SIZE
      : JOB_DETAILS_MAX_PAGE_SIZE,
  });

  const scope = {
    job_id: jobId,
    filters: parseJobDetailsFilters(input.filters),
    allowedStages,
    favoriteEmails,
  };

  const [{ candidatesData, totalCount }, facetRows] = await Promise.all([
    findJobDetailsPageRows(scope, buildSortStage(sort), skip, limit),
    input.includeFacets === false ? null : findJobDetailsFacetRows(scope),
  ]);

  const pageResponse = await formatJobDetailsResponse(
    jobId,
    candidatesData,
    totalCount,
    page,
    limit,
    buildJobWithScreeningData(job)
  );

  return facetRows
    ? { ...pageResponse, ...formatJobDetailsFacets(facetRows) }
    : pageResponse;
}

export async function findJobDetailsFacets(
  input: GetJobDetailsFacetsBody & JobDetailsViewer
): Promise<JobDetailsFacetsResponse> {
  const [{ allowedStages }, favoriteEmails] = await Promise.all([
    resolveJobDetailsAccess(input.jobId, input.userId),
    resolveFavoriteEmails(input),
  ]);

  const facetRows = await findJobDetailsFacetRows({
    job_id: input.jobId,
    filters: parseJobDetailsFilters(input.filters),
    allowedStages,
    favoriteEmails,
  });

  return formatJobDetailsFacets(facetRows);
}
