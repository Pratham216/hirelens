import type {
  StageCandidateRow,
  StageCandidatesQuery,
} from "@hirelens/contracts/rest-dashboard";
import type mongoose from "mongoose";
import { JobDescription } from "../model/job-description.model";
import {
  buildPaginationEnvelope,
  type PageEnvelope,
} from "../utils/build-pagination-envelope.util";
import { parsePagination } from "../utils/pagination.util";
import { splitFilterList } from "./cross-model/search-clauses.queries";
import { findFavoriteEmailsForRecruiterFamily } from "./helpers/recruiter-family-favorites.helper";
import { aggregateJobApplications } from "./job-application.queries";
import {
  buildFilteredJobsQuery,
  buildStageCandidatesMatchStage,
  buildStageFacetCounts,
  type FacetJob,
  getStagesToFilter,
} from "./job-application-stage-candidates.queries";
import {
  findJobIdsByFilter,
  findStageJobsByAuthor,
} from "./job-description.queries";

interface LeanJobApplication {
  _id: mongoose.Types.ObjectId;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  linkedin?: string;
  resume?: string;
  jobId?: {
    _id?: mongoose.Types.ObjectId;
    job_title?: string;
    job_location?: string;
    createdAt?: string | Date;
    organizationProfileName?: string;
  } | null;
  stage?: string;
  stageHistory?: string[];
  rejectReason?: string[];
  cvGrading?: {
    profile_details?: {
      contact?: string;
    };
  };
  resumeParsedData?: {
    resume?: {
      About?: {
        Mobile?: string | string[];
      };
      Weblinks?: {
        LinkedIn?: string;
      };
    };
  };
}

function getCandidatePhoneNumber(app: LeanJobApplication): string {
  return app.phoneNumber || "";
}

function getCandidateName(app: LeanJobApplication): string {
  return `${app.firstName || ""} ${app.lastName || ""}`.trim();
}

function getCandidateLinkedin(app: LeanJobApplication): string {
  const raw = app.linkedin;
  if (!raw) {
    return "";
  }
  return raw.startsWith("http") ? raw : `https://${raw}`;
}

interface FormattedJobInfo {
  jobId: string;
  jobTitle: string;
  jobLocation: string;
  jobCreatedAt: string;
  organizationProfileName: string;
}

function getFormattedJobInfo(
  jobIdObj?: LeanJobApplication["jobId"]
): FormattedJobInfo {
  const createdAt = jobIdObj?.createdAt;
  return {
    jobId: jobIdObj?._id?.toString() || "",
    jobTitle: jobIdObj?.job_title || "",
    jobLocation: jobIdObj?.job_location || "",
    jobCreatedAt:
      createdAt instanceof Date ? createdAt.toISOString() : createdAt || "",
    organizationProfileName: jobIdObj?.organizationProfileName || "",
  };
}

function formatStageCandidate(app: LeanJobApplication): StageCandidateRow {
  const jobInfo = getFormattedJobInfo(app.jobId);
  return {
    _id: app._id.toString(),
    name: getCandidateName(app),
    email: app.email || "",
    phoneNumber: getCandidatePhoneNumber(app),
    linkedin: getCandidateLinkedin(app),
    resume: app.resume || "",
    ...jobInfo,
    stage: app.stage || "Sourced",
    stageHistory: app.stageHistory || [],
    rejectReason: app.rejectReason || [],
  };
}

async function fetchStageCandidatesPage(params: {
  matchStage: Record<string, unknown>;
  page: number;
  limit: number;
}): Promise<{
  total: number;
  candidates: StageCandidateRow[];
}> {
  const { matchStage, page, limit } = params;
  const skip = (page - 1) * limit;

  const [totalCountResult, pageRows] = await Promise.all([
    aggregateJobApplications<{ total: number }>([
      { $match: matchStage },
      { $count: "total" },
    ]),
    aggregateJobApplications<LeanJobApplication>([
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          firstName: 1,
          lastName: 1,
          email: 1,
          phoneNumber: 1,
          linkedin: 1,
          resume: 1,
          stage: 1,
          stageHistory: 1,
          rejectReason: 1,
          jobId: 1,
          createdAt: 1,
        },
      },
      {
        $lookup: {
          from: JobDescription.collection.name,
          localField: "jobId",
          foreignField: "_id",
          as: "jobId",
        },
      },
      {
        $unwind: {
          path: "$jobId",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $addFields: {
          jobId: {
            _id: "$jobId._id",
            job_title: "$jobId.job_title",
            job_location: "$jobId.job_location",
            createdAt: "$jobId.createdAt",
            organizationProfileName: "$jobId.organizationProfileName",
          },
        },
      },
    ]),
  ]);

  const total = totalCountResult[0]?.total ?? 0;
  const candidates = pageRows.map((app) =>
    formatStageCandidate(app as LeanJobApplication)
  );

  return { total, candidates };
}

function emptyStageCandidatesPayload(
  page: number,
  limit: number,
  extras?: {
    companyCounts?: Record<string, number>;
    locationCounts?: Record<string, number>;
    stageCounts?: Record<string, number>;
  }
) {
  return {
    candidates: [] as StageCandidateRow[],
    pagination: buildPaginationEnvelope(page, limit, 0),
    companyCounts: extras?.companyCounts ?? {},
    locationCounts: extras?.locationCounts ?? {},
    stageCounts: extras?.stageCounts ?? {},
  };
}

export async function findStageCandidates(
  input: StageCandidatesQuery & { userId: string; userEmail?: string }
): Promise<{
  candidates: StageCandidateRow[];
  pagination: PageEnvelope;
  companyCounts: Record<string, number>;
  locationCounts: Record<string, number>;
  stageCounts: Record<string, number>;
}> {
  const group = input.group || "shortlisted";
  const search = (input.search || "").trim();
  const { page, limit } = parsePagination(input, {
    page: 1,
    limit: 25,
  });
  const favoritesOnly = input.favoritesOnly === "true";
  const companyFilter = splitFilterList(input.companies);
  const locationFilter = splitFilterList(input.locations);
  const { userId } = input;

  const stagesToFilter = getStagesToFilter(group, input.stages);

  const [favoriteEmails, allHrJobs] = await Promise.all([
    favoritesOnly
      ? findFavoriteEmailsForRecruiterFamily(userId, input.userEmail)
      : Promise.resolve([] as string[]),
    findStageJobsByAuthor(userId),
  ]);

  if (favoritesOnly && favoriteEmails.length === 0) {
    return emptyStageCandidatesPayload(page, limit);
  }

  if (!allHrJobs || allHrJobs.length === 0) {
    return emptyStageCandidatesPayload(page, limit);
  }

  const [
    { companyCounts, locationCounts, finalStageCounts },
    filteredHrJobIds,
  ] = await Promise.all([
    buildStageFacetCounts({
      userId,
      search,
      group,
      allHrJobs: allHrJobs as FacetJob[],
      companyFilter,
      locationFilter,
      stagesToFilter,
      favoriteEmails: favoritesOnly ? favoriteEmails : undefined,
    }),
    (async () =>
      companyFilter.length === 0 && locationFilter.length === 0
        ? allHrJobs.map((job) => job._id)
        : (
            await findJobIdsByFilter(
              buildFilteredJobsQuery({
                userId,
                companyFilter,
                locationFilter,
              })
            )
          ).map((job) => job._id))(),
  ]);

  if (filteredHrJobIds.length === 0) {
    return emptyStageCandidatesPayload(page, limit, {
      companyCounts,
      locationCounts,
      stageCounts: finalStageCounts,
    });
  }

  const matchStage = await buildStageCandidatesMatchStage(
    userId,
    search,
    filteredHrJobIds,
    stagesToFilter,
    favoritesOnly ? favoriteEmails : undefined
  );

  const { total, candidates } = await fetchStageCandidatesPage({
    matchStage,
    page,
    limit,
  });

  return {
    candidates,
    pagination: buildPaginationEnvelope(page, limit, total),
    companyCounts,
    locationCounts,
    stageCounts: finalStageCounts,
  };
}
