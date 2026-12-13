import type {
  JobDetailsFacetsResponse,
  JobDetailsResponse,
} from "@hirelens/contracts/rest-jobs";
import { formatJobHeaderDateDisplay } from "@hirelens/shared-utils/date-utils";
import type { ExperienceFallbackProfile } from "@utils/profile-grading.util";
import { handleExperienceFallback } from "@utils/profile-grading.util";
import type mongoose from "mongoose";
import type { JobApplicationCommentForEnrichment } from "../types/job-application-comment-for-enrichment.type";
import { buildPaginationEnvelope } from "../utils/build-pagination-envelope.util";
import { slimCvGradingForJobList } from "../utils/slim-cv-grading-for-job-list.util";
import { enrichCandidatesCommentsAuthorType } from "./enrich-candidates-comments-author-type.queries";
import type {
  ScenarioCandidateProfile,
} from "./interview-context.queries";
import {
  findApplicationNumbersByJobId,
} from "./job-application.queries";

export const buildSortStage = (sort: {
  field: string;
  order: "asc" | "desc";
  id?: string;
}): Record<string, 1 | -1> => {
  const sortStage: Record<string, 1 | -1> = {};
  const sortOrder = sort.order === "asc" ? 1 : -1;

  switch (sort.id || sort.field) {
    case "Name":
      sortStage.firstName = sortOrder;
      break;
    case "DateApplied":
    case "createdAt":
      sortStage.createdAt = sortOrder;
      break;
    case "aiScore":
    case "screeningScore":
      sortStage.screeningScore = sortOrder;
      sortStage.createdAt = 1;
      sortStage._id = 1;
      break;
    case "HiringStage":
    case "stage":
      sortStage.stage = sortOrder;
      break;
    case "Experience":
      sortStage.yearsOfExperience = sortOrder;
      break;
    case "aiInterviewScore":
      sortStage.aiInterviewSummarySort = sortOrder;
      sortStage.screeningScore = -1;
      sortStage.createdAt = 1;
      sortStage._id = 1;
      break;
    case "ApplicationNumber":
      sortStage.createdAt = sortOrder === 1 ? 1 : -1;
      break;
    default:
      sortStage.createdAt = -1;
  }
  return sortStage;
};

export const resolveExperienceSortStage = (
  sortStage: Record<string, 1 | -1>
): Record<string, 1 | -1> => {
  let resolvedSortStage = { ...sortStage };
  const experienceSortOrder = sortStage.yearsOfExperience;
  const hasExperienceSort = experienceSortOrder !== undefined;
  if (hasExperienceSort) {
    const { yearsOfExperience: _ignored, ...remainingSortStage } =
      resolvedSortStage;
    resolvedSortStage = remainingSortStage;
    (resolvedSortStage as Record<string, number>).effectiveYearsOfExperience =
      experienceSortOrder;
  }
  return resolvedSortStage;
};

type CandidateForEnrichment = ExperienceFallbackProfile &
  ScenarioCandidateProfile & {
    _id: mongoose.Types.ObjectId;
    applicationNumber?: string;
    cvGrading?: unknown;
    [key: string]: unknown;
  };

const processAndAttachCandidate = (
  candidate: CandidateForEnrichment,
  candidatesWithInterviewLinks: Set<string>,
  applicationNumberMap: Map<string, string>
): Record<string, unknown> => {
  handleExperienceFallback(candidate);
  candidate.userRecordingUrl = null;
  const enriched = {
    ...candidate,

    applicationNumber:
      candidate.applicationNumber ??
      applicationNumberMap.get(candidate._id.toString()),
    hasInterviewLink: candidatesWithInterviewLinks.has(
      candidate._id.toString()
    ),
  };

  const slimGrading = slimCvGradingForJobList(enriched.cvGrading);

  if (slimGrading) {
    return { ...enriched, cvGrading: slimGrading };
  }

  const { cvGrading: _removed, ...withoutGrading } = enriched as Record<
    string,
    unknown
  >;
  return withoutGrading;
};

interface JobScreeningOrganisationLean {
  organization_name?: string | null;
  profilePicture?: string;
  organizationProfiles?: Array<{
    profileId?: string | null;
    organization_name?: string | null;
  }>;
}

interface JobScreeningLean {
  organisationId?:
    | JobScreeningOrganisationLean
    | { toString(): string }
    | string
    | null;
  organizationProfileName?: string | null;
  organizationProfileId?: string | null;
  organizationProfileIndex?: number;
  screeningQuestions?: {
    preDefined?: string[];
    custom?: { question: string; type: string; options: string[] }[];
    skillWeightages?: unknown;
    languagePreference?: unknown;
    aiCustomQuestions?: unknown[];
  };
  aiInterviewEnabled?: boolean;
  [key: string]: unknown;
}

export function buildJobWithScreeningData(job: JobScreeningLean) {
  const rawOrg = job.organisationId;
  const organisation =
    typeof rawOrg === "object" &&
    rawOrg !== null &&
    ("organization_name" in rawOrg ||
      "organizationProfiles" in rawOrg ||
      "profilePicture" in rawOrg)
      ? rawOrg
      : null;

  const selectedProfile = job.organizationProfileId
    ? organisation?.organizationProfiles?.find(
        (profile) => profile.profileId === job.organizationProfileId
      )
    : organisation?.organizationProfiles?.find(
        (profile) =>
          profile.organization_name?.trim().toLowerCase() ===
          (job.organizationProfileName || organisation?.organization_name || "")
            .trim()
            .toLowerCase()
      );
  const organizationProfileName =
    selectedProfile?.organization_name?.trim() ||
    job.organizationProfileName ||
    organisation?.organization_name?.trim() ||
    null;

  const screeningQuestions = job.screeningQuestions;
  const createdAt = job.createdAt;

  return {
    ...job,
    organizationProfileName,
    jobHeaderDateDisplay: formatJobHeaderDateDisplay(
      createdAt instanceof Date || typeof createdAt === "string"
        ? createdAt
        : null
    ),
    screeningQuestions,
    screeningData: {
      preDefined: screeningQuestions?.preDefined || [],
      custom: screeningQuestions?.custom || [],
      aiInterviewEnabled: false,
      skillWeightages: screeningQuestions?.skillWeightages,
      languagePreference: screeningQuestions?.languagePreference,
      aiCustomQuestions: screeningQuestions?.aiCustomQuestions || [],
    },
  };
}

interface CountRow {
  _id: string;
  count: number;
}

export interface JobDetailsFacetRows {
  hiringStageCountsGlobal: CountRow[];
  candidateTypeCountsGlobal: CountRow[];
  locationFacets: CountRow[];
  filteredHiringStages: CountRow[];
  filteredTypes: CountRow[];
}

const countsToMap = (rows: CountRow[]): Record<string, number> => {
  const map: Record<string, number> = {};
  for (const item of rows) {
    map[item._id] = item.count;
  }
  return map;
};

export const formatJobDetailsFacets = (
  rows: JobDetailsFacetRows
): JobDetailsFacetsResponse => ({
  hiringStageCountsGlobal: countsToMap(rows.hiringStageCountsGlobal),
  candidateTypeCountsGlobal: countsToMap(rows.candidateTypeCountsGlobal),
  locationFacets: rows.locationFacets,
  filteredFacets: {
    hiringStages: rows.filteredHiringStages,
    types: rows.filteredTypes,
  },
});

export const formatJobDetailsResponse = async (
  jobId: string,
  candidatesData: unknown[],
  totalCount: number,
  page: number,
  limit: number,
  jobWithScreeningData: unknown
): Promise<JobDetailsResponse> => {
  const candidateIds = (
    candidatesData as Array<{ _id: mongoose.Types.ObjectId }>
  ).map((c) => c._id);

  const applicationNumberMap = await findApplicationNumbersByJobId(
    jobId,
    candidateIds.map((id) => String(id))
  );

  const candidatesWithInterviewLinks = new Set<string>();

  const candidatesWithLinks = (
    candidatesData as Array<{ _id: mongoose.Types.ObjectId }>
  ).map((candidate) => {
    const processed = processAndAttachCandidate(
      candidate,
      candidatesWithInterviewLinks,
      applicationNumberMap
    ) as Record<string, unknown>;
    return processed;
  });

  await enrichCandidatesCommentsAuthorType(
    candidatesWithLinks as Array<{
      comments?: JobApplicationCommentForEnrichment[];
    }>
  );

  return {
    job: jobWithScreeningData,
    candidates: candidatesWithLinks,
    pagination: buildPaginationEnvelope(page, limit, totalCount),
  };
};
