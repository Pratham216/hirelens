import type {
  TalentPoolCandidate,
  TalentPoolQuery,
} from "@hirelens/contracts/rest-dashboard";
import { buildRecruiterNameByUserId } from "@queries/recruiter-names.queries";
import mongoose from "mongoose";
import {
  buildPaginationEnvelope,
  type PageEnvelope,
} from "../utils/build-pagination-envelope.util";
import { normalizeEmailLower } from "../utils/normalize-email-lower.util";
import { parsePagination } from "../utils/pagination.util";
import type {
  ResumeEducationLike,
  ResumeExperienceLike,
  ResumeParsedLike,
} from "../utils/resolve-recent-experience.util";
import {
  resolveRecentEducationDisplay,
  resolveRecentExperienceDisplay,
} from "../utils/resolve-recent-experience-education.util";
import { splitFilterList } from "./cross-model/search-clauses.queries";
import { buildFavoritedOwnerIdsByEmail } from "./helpers/favorited-owners.helper";
import { resolveTalentPoolRecruiterIds } from "./helpers/talent-pool-recruiters.helper";
import {
  aggregateJobApplications,
  findTalentApplicationRowsByIds,
} from "./job-application.queries";
import {
  buildJobOwnerMap,
  buildTalentPoolHydratePipeline,
  buildTalentPoolMatchStage,
  buildTalentPoolPipelines,
  type JobOwnerMeta,
  type PaginatedResult,
  resolveFavoriteEmails,
  talentPoolSearchNeedsFullIdentity,
} from "./job-application-talent-pool.queries";
import { findTalentJobsByAuthorIds } from "./job-description.queries";
import { type TalentPoolSourcingOption } from "./talent-pool-sourcing-options.queries";

interface RawCandidate {
  _id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  gender?: string;
  experienceDetails?: string;
  currentEmployer?: string;
  currentDesignation?: string;
  phoneNumber?: string;
  educationalDetails?: string;
  resumeEducationDetails?: string;
  resumeWorkExperience?: ResumeExperienceLike[];
  resumeInternships?: ResumeExperienceLike[];
  resumeEducation?: ResumeEducationLike[];
  linkedin?: string;
  resume?: string;
  appliedJobs: Array<{
    candidateId?: unknown;
    jobId: string | { toString(): string };
    stage: string;
    ranking: number;
    createdAt: Date | string;
    jobOwnerLabel?: string;
    isSelf?: boolean;
    jobOwnerUserId?: string;
    ownerFavorited?: boolean;
  }>;
  skills?: string[];
  technicalSkill?: string[];
  cvGradingProfileDetails?: {
    technical_skill?: string[];
    education_degree_and_field_name?: string;
    college?: string;
    gender?: string;
    contact?: string;
  };
  resumeSkills?: string[];
}

type MappedAppliedJob = TalentPoolCandidate["appliedJobs"][number];

function buildResumeParsedFromRaw(c: RawCandidate): ResumeParsedLike | null {
  if (
    !(
      c.resumeWorkExperience?.length ||
      c.resumeInternships?.length ||
      c.resumeEducation?.length
    )
  ) {
    return null;
  }
  return {
    resume: {
      WorkExperience: c.resumeWorkExperience,
      Internships: c.resumeInternships,
      Education: c.resumeEducation,
    },
  };
}

function getEducationFallbackDegree(c: RawCandidate): string {
  return c.cvGradingProfileDetails?.education_degree_and_field_name || "";
}

function getEducationFallbackCollege(c: RawCandidate): string {
  return c.cvGradingProfileDetails?.college || "";
}

function formatCurrentExperienceDisplay(c: RawCandidate): string {
  return (
    resolveRecentExperienceDisplay(buildResumeParsedFromRaw(c), {
      employer: c.currentEmployer,
      designation: c.currentDesignation,
      experienceDetails: c.experienceDetails,
    }) || ""
  );
}

function formatEducation(c: RawCandidate): string {
  const parsed = buildResumeParsedFromRaw(c);
  const fromParsedOnly = resolveRecentEducationDisplay(parsed);
  if (fromParsedOnly) {
    return fromParsedOnly;
  }

  if (c.educationalDetails) {
    return c.educationalDetails;
  }

  const fromFallback = resolveRecentEducationDisplay(null, {
    degree: getEducationFallbackDegree(c),
    college: getEducationFallbackCollege(c),
  });
  if (fromFallback) {
    return fromFallback;
  }

  if (c.resumeEducationDetails) {
    return c.resumeEducationDetails;
  }
  return "";
}

function formatPhoneNumber(c: RawCandidate): string {
  return c.phoneNumber || "";
}

function formatGender(c: RawCandidate): string {
  return c.gender || "";
}

function formatLinkedin(linkedin: string | undefined): string {
  if (!linkedin) {
    return "";
  }
  if (linkedin.startsWith("http://") || linkedin.startsWith("https://")) {
    return linkedin;
  }
  return `https://${linkedin}`;
}

function parseSkillsString(skillsVal: string[] | undefined): string[] {
  if (!skillsVal || skillsVal.length === 0) {
    return [];
  }
  return skillsVal
    .flatMap((s: string) =>
      typeof s === "string" ? s.split(",").map((x) => x.trim()) : []
    )
    .filter(Boolean);
}

function extractSkills(c: RawCandidate): {
  skills: string[];
  skillsSource: string;
} {
  const cvGradingTech = parseSkillsString(
    c.cvGradingProfileDetails?.technical_skill
  );
  if (cvGradingTech.length > 0) {
    return {
      skills: cvGradingTech,
      skillsSource: "JobApplication.cvGrading.profile_details.technical_skill",
    };
  }

  return { skills: [], skillsSource: "" };
}

function formatAppliedJobCreatedAt(createdAt: unknown): string {
  if (createdAt instanceof Date) {
    return createdAt.toISOString();
  }
  if (typeof createdAt === "string" && createdAt.length > 0) {
    return createdAt;
  }
  return "";
}

function mapAppliedJob(
  job: RawCandidate["appliedJobs"][number],
  jobOwnerMap: Map<string, JobOwnerMeta>,
  currentUserId: string,
  favoritedOwners?: Set<string>
): MappedAppliedJob {
  const jobId = job.jobId ? job.jobId.toString() : "";
  const owner = jobOwnerMap.get(jobId);
  const ownerUserId = owner?.ownerUserId || "";
  const isSelf = Boolean(ownerUserId) && ownerUserId === currentUserId;
  const ranking =
    typeof job.ranking === "number" ? job.ranking : Number(job.ranking) || 0;

  return {
    ...job,
    candidateId: job.candidateId ? String(job.candidateId) : undefined,
    jobId,
    jobTitle: owner?.title || "",
    stage: String(job.stage || "Applied"),
    ranking,
    createdAt: formatAppliedJobCreatedAt(job.createdAt),
    isSelf,
    jobOwnerLabel: isSelf ? "Self" : owner?.ownerName || "",
    jobOwnerUserId: ownerUserId || undefined,
    ownerFavorited: Boolean(ownerUserId && favoritedOwners?.has(ownerUserId)),
  };
}

function formatCandidate(
  c: RawCandidate,
  jobOwnerMap: Map<string, JobOwnerMeta>,
  currentUserId: string,
  favoritedOwnerIdsByEmail?: Map<string, Set<string>>
): TalentPoolCandidate {
  const candidateName = `${c.firstName || ""} ${c.lastName || ""}`.trim();
  const { skills, skillsSource } = extractSkills(c);
  const emailKey = normalizeEmailLower(c.email);
  const favoritedOwners = favoritedOwnerIdsByEmail?.get(emailKey);
  let favoritedByOtherRecruiters = false;
  if (favoritedOwners) {
    for (const ownerId of favoritedOwners) {
      if (ownerId !== currentUserId) {
        favoritedByOtherRecruiters = true;
        break;
      }
    }
  }

  const appliedJobsMapped = c.appliedJobs.map((job) =>
    mapAppliedJob(job, jobOwnerMap, currentUserId, favoritedOwners)
  );

  return {
    name: candidateName,
    email: c.email,
    gender: formatGender(c),
    experience: formatCurrentExperienceDisplay(c),
    education: formatEducation(c),
    phoneNumber: formatPhoneNumber(c),
    linkedin: formatLinkedin(c.linkedin),
    resume: c.resume || "",
    appliedJobs: appliedJobsMapped,
    favoritedByOtherRecruiters,
    skills,
    skillsSource,
  };
}

function mapLeanApplicationToRawCandidate(
  app: Record<string, unknown>
): RawCandidate {
  const cvGrading = app.cvGrading as
    | {
        profile_details?: RawCandidate["cvGradingProfileDetails"];
      }
    | undefined;
  const resumeParsedData = app.resumeParsedData as
    | {
        resume?: {
          About?: { Mobile?: string | string[]; Gender?: string };
          WorkExperience?: RawCandidate["resumeWorkExperience"];
          Internships?: RawCandidate["resumeInternships"];
          Education?: RawCandidate["resumeEducation"];
          Weblinks?: { LinkedIn?: string };
          Skills?: string[];
        };
        educationDetails?: string;
        skills?: string[];
      }
    | undefined;

  return {
    _id: String(app._id),
    email: typeof app.email === "string" ? app.email : "",
    firstName: app.firstName as string | undefined,
    lastName: app.lastName as string | undefined,
    gender: app.gender as string | undefined,
    phoneNumber: app.phoneNumber as string | undefined,
    educationalDetails: app.educationalDetails as string | undefined,
    resume: app.resume as string | undefined,
    skills: app.skills as string[] | undefined,
    technicalSkill: app.technicalSkill as string[] | undefined,
    currentDesignation: app.currentDesignation as string | undefined,
    currentEmployer: app.currentEmployer as string | undefined,
    experienceDetails: app.experienceDetails as string | undefined,
    cvGradingProfileDetails: cvGrading?.profile_details,
    resumeEducationDetails: resumeParsedData?.educationDetails,
    resumeWorkExperience: resumeParsedData?.resume?.WorkExperience,
    resumeInternships: resumeParsedData?.resume?.Internships,
    resumeEducation: resumeParsedData?.resume?.Education,
    linkedin: app.linkedin as string | undefined,
    resumeSkills: resumeParsedData?.resume?.Skills,
    appliedJobs: [],
  };
}

function latestAppliedJob(result: PaginatedResult): {
  candidateId: unknown;
} | null {
  if (!result.appliedJobs?.length) {
    return null;
  }
  const sorted = [...result.appliedJobs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return sorted[0] ?? null;
}

function assembleCandidates(
  paginatedResults: PaginatedResult[],
  appsById: Map<string, RawCandidate>
): RawCandidate[] {
  return paginatedResults.map((r) => {
    const latest = latestAppliedJob(r);
    const latestInfo =
      (latest ? appsById.get(String(latest.candidateId)) : undefined) ||
      ({} as Partial<RawCandidate>);

    const sortedAppliedJobs = [...r.appliedJobs].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return {
      ...latestInfo,
      _id: r._id,
      email: (r.email || latestInfo.email || "").toString(),
      phoneNumber: (r.phoneNumber || latestInfo.phoneNumber || "").toString(),
      appliedJobs: sortedAppliedJobs,
    } as RawCandidate;
  });
}

async function fetchRawCandidates(
  paginatedResults: PaginatedResult[]
): Promise<RawCandidate[]> {
  if (paginatedResults.length === 0) {
    return [];
  }

  const candidateIds = [
    ...new Set(
      paginatedResults.flatMap((r) =>
        r.appliedJobs.map((job) => String(job.candidateId))
      )
    ),
  ].filter((id) => mongoose.isValidObjectId(id));

  if (candidateIds.length === 0) {
    return assembleCandidates(paginatedResults, new Map());
  }

  const objectIds = candidateIds.map((id) => new mongoose.Types.ObjectId(id));

  const apps =
    await findTalentApplicationRowsByIds(objectIds).lean<
      Record<string, unknown>[]
    >();

  const appsById = new Map(
    apps.map((app) => [String(app._id), mapLeanApplicationToRawCandidate(app)])
  );

  return assembleCandidates(paginatedResults, appsById);
}

async function resolveTalentPoolJobsContext(input: {
  userId: string;
  userEmail?: string;
}) {
  const recruiterIds = await resolveTalentPoolRecruiterIds(
    input.userId,
    input.userEmail
  );
  const [nameByUserId, allJobs] = await Promise.all([
    buildRecruiterNameByUserId(recruiterIds),
    findTalentJobsByAuthorIds(recruiterIds),
  ]);
  return { recruiterIds, nameByUserId, allJobs: allJobs ?? [] };
}

export async function findTalentPoolCandidates(
  input: TalentPoolQuery & { userId: string; userEmail?: string }
): Promise<{
  candidates: TalentPoolCandidate[];
  pagination: PageEnvelope;
  sourcingOptions: TalentPoolSourcingOption[];
}> {
  const { page, limit } = parsePagination(input, { page: 1, limit: 10 });
  const search = (input.search || "").trim();
  const favoritesOnly = input.favoritesOnly === "true";
  const sourcedByFilter = splitFilterList(input.sourcedBy);
  const { userId } = input;

  const { recruiterIds, nameByUserId, allJobs } =
    await resolveTalentPoolJobsContext({
      userId,
      userEmail: input.userEmail,
    });

  if (allJobs.length === 0) {
    return {
      candidates: [],
      pagination: buildPaginationEnvelope(page, limit, 0),

      sourcingOptions: [],
    };
  }

  const sourcedJobs =
    sourcedByFilter.length > 0
      ? allJobs.filter((job) =>
          sourcedByFilter.includes(job.added_by?.toString() || "")
        )
      : allJobs;

  if (sourcedByFilter.length > 0 && sourcedJobs.length === 0) {
    return {
      candidates: [],
      pagination: buildPaginationEnvelope(page, limit, 0),
      sourcingOptions: [],
    };
  }

  const jobOwnerMap = buildJobOwnerMap(allJobs, nameByUserId);
  const allJobIds = allJobs.map((job) => job._id);
  const sourcedJobIds = sourcedJobs.map((job) => job._id);

  const favoriteEmails = await resolveFavoriteEmails(
    userId,
    input.userEmail,
    favoritesOnly
  );
  if (favoritesOnly && favoriteEmails.length === 0) {
    return {
      candidates: [],
      pagination: buildPaginationEnvelope(page, limit, 0),
      sourcingOptions: [],
    };
  }

  const identityMode =
    !favoritesOnly && talentPoolSearchNeedsFullIdentity(search)
      ? "full"
      : "emailLower";

  const matchStage = buildTalentPoolMatchStage(
    allJobIds,
    search,
    favoritesOnly,
    favoriteEmails,
    { identityMode }
  );

  const { listPipeline, countPipeline } = buildTalentPoolPipelines({
    matchStage,
    sourcedJobIds,
    hasSourcingFilter: sourcedByFilter.length > 0,
    page,
    limit,
    identityMode,
  });

  const [leanPage, countResult] = await Promise.all([
    aggregateJobApplications<{
      _id: string;
      email: string;
      phoneNumber?: string;
    }>(listPipeline),
    aggregateJobApplications<{ total: number }>(countPipeline),
  ]);

  const total = countResult[0]?.total ?? 0;
  const identityKeys = leanPage
    .map((row) => row._id)
    .filter((key): key is string => typeof key === "string" && key.length > 0);

  const hydratedRows =
    identityKeys.length === 0
      ? []
      : await aggregateJobApplications<PaginatedResult>(
          buildTalentPoolHydratePipeline({
            jobIds: allJobIds,
            identityKeys,
          })
        );

  const hydratedByKey = new Map(
    hydratedRows.map((row) => [String(row._id), row])
  );
  const paginatedResults: PaginatedResult[] = leanPage.map((row) => {
    const hydrated = hydratedByKey.get(String(row._id));
    return {
      _id: row._id,
      email: hydrated?.email || row.email || "",
      phoneNumber: hydrated?.phoneNumber || row.phoneNumber,
      appliedJobs: hydrated?.appliedJobs ?? [],
    };
  });

  const emailsForFavorites = paginatedResults
    .map((r) => r.email)
    .filter((e): e is string => typeof e === "string" && e.trim().length > 0);

  const [rawCandidates, favoritedOwnerIdsByEmail] = await Promise.all([
    fetchRawCandidates(paginatedResults),
    buildFavoritedOwnerIdsByEmail(emailsForFavorites, recruiterIds),
  ]);

  const candidates = rawCandidates.map((c) =>
    formatCandidate(c, jobOwnerMap, userId, favoritedOwnerIdsByEmail)
  );

  return {
    candidates,
    pagination: buildPaginationEnvelope(page, limit, total),
    sourcingOptions: [],
  };
}
