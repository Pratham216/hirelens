import {
  TALENT_POOL_MIN_PHONE_DIGITS,
  TALENT_POOL_PHONE_FIELD_PATHS,
} from "@constants/talent-pool-identity.constants";
import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";
import { buildTalentPoolHasIdentityMatch } from "@utils/build-talent-pool-has-identity-match.util";
import { buildTalentPoolIdentityKeyStages } from "@utils/build-talent-pool-identity-key-stages.util";
import type { PipelineStage } from "mongoose";
import { buildNameEmailSearchOr } from "./cross-model/search-clauses.queries";
import { findFavoriteEmailsForRecruiterFamily } from "./helpers/recruiter-family-favorites.helper";

const SEARCH_WHITESPACE = /\s+/;
const EMAIL_IDENTITY_PREFIX = "email:";
const PHONE_IDENTITY_PREFIX = "phone:";
const LIKELY_NAME_TERM = /^[a-zA-Z][a-zA-Z.'-]*$/;

export interface PaginatedResult {
  _id: string;
  email: string;
  phoneNumber?: string;
  appliedJobs: Array<{
    candidateId: unknown;
    jobId: unknown;
    stage: string;
    ranking: number;
    createdAt: Date | string;
  }>;
}

function buildTalentPoolSearchOr(search: string): Record<string, unknown>[] {
  const trimmed = search.trim();
  const tokens = trimmed
    .split(SEARCH_WHITESPACE)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);

  const nameLike =
    tokens.length > 0 && tokens.every((token) => LIKELY_NAME_TERM.test(token));
  const clauses: Record<string, unknown>[] = nameLike
    ? buildNameEmailSearchOr(trimmed, ["emailLower"])
    : buildNameEmailSearchOr(trimmed, [
        "emailLower",
        "currentDesignation",
        "currentEmployer",
        "cvGrading.profile_details.technical_skill",
      ]);

  if (tokens.length > 1) {
    clauses.push({
      $and: tokens.map((token) => {
        const tokenRegex = new RegExp(escapeRegExp(token), "i");
        return {
          $or: [
            { firstName: tokenRegex },
            { lastName: tokenRegex },
            { emailLower: tokenRegex },
            ...(nameLike
              ? []
              : [
                  {
                    "cvGrading.profile_details.technical_skill": tokenRegex,
                  },
                ]),
          ],
        };
      }),
    });
  }

  const digits = search.replace(/\D/g, "");
  if (digits.length >= TALENT_POOL_MIN_PHONE_DIGITS) {
    const flexibleDigits = new RegExp(digits.split("").join("\\D*"));
    for (const field of TALENT_POOL_PHONE_FIELD_PATHS) {
      clauses.push({ [field]: flexibleDigits });
    }
  }

  return clauses;
}

function buildSearchClause(search: string): Record<string, unknown> {
  const trimmed = search.trim();
  const emailLower = trimmed.toLowerCase();
  if (emailLower.includes("@")) {
    return {
      emailLower: {
        $regex: `^${escapeRegExp(emailLower)}`,
      },
    };
  }
  return { $or: buildTalentPoolSearchOr(trimmed) };
}

const EMAIL_LOWER_NONEMPTY = {
  $exists: true,
  $nin: ["", " ", null],
} as const;

export function talentPoolSearchNeedsFullIdentity(search: string): boolean {
  const digits = search.replace(/\D/g, "");
  return digits.length >= TALENT_POOL_MIN_PHONE_DIGITS;
}

export function buildTalentPoolMatchStage(
  jobIds: unknown[],
  search: string,
  favoritesOnly: boolean,
  favoriteEmails: string[],
  options?: { identityMode?: "emailLower" | "full" }
): Record<string, unknown> {
  if (favoritesOnly) {
    const normalizedFavoriteEmails = favoriteEmails
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    const matchStage: Record<string, unknown> = {
      jobId: { $in: jobIds },
      emailLower: { $in: normalizedFavoriteEmails },
    };
    if (search) {
      matchStage.$and = [buildSearchClause(search)];
    }
    return matchStage;
  }

  const identityMode = options?.identityMode ?? "full";
  const identityClause =
    identityMode === "emailLower"
      ? { emailLower: EMAIL_LOWER_NONEMPTY }
      : buildTalentPoolHasIdentityMatch();

  const clauses: Record<string, unknown>[] = [identityClause];
  if (search) {
    clauses.push(buildSearchClause(search));
  }

  return {
    jobId: { $in: jobIds },
    $and: clauses,
  };
}

export async function resolveFavoriteEmails(
  userId: string,
  userEmail: string | undefined,
  favoritesOnly: boolean
): Promise<string[]> {
  if (!favoritesOnly) {
    return [];
  }
  return await findFavoriteEmailsForRecruiterFamily(userId, userEmail);
}

function buildLeanIdentityPageGroupStage(): PipelineStage {
  return {
    $group: {
      _id: "$talentPoolIdentityKey",
      email: { $first: "$email" },
      phoneNumber: { $first: "$phoneNumber" },
      latestCreatedAt: { $max: "$createdAt" },
    },
  };
}

function buildCountIdentityGroupStage(): PipelineStage {
  return {
    $group: {
      _id: "$talentPoolIdentityKey",
    },
  };
}

function buildHydrateAppliedJobsGroupStage(): PipelineStage {
  return {
    $group: {
      _id: "$talentPoolIdentityKey",
      email: { $first: "$email" },
      phoneNumber: { $first: "$phoneNumber" },
      appliedJobs: {
        $push: {
          candidateId: "$_id",
          jobId: "$jobId",
          stage: "$stage",
          ranking: "$screeningScore",
          createdAt: "$createdAt",
        },
      },
    },
  };
}

function buildHydrateAppliedJobsByEmailLowerGroupStage(): PipelineStage {
  return {
    $group: {
      _id: "$emailLower",
      email: { $first: "$email" },
      phoneNumber: { $first: "$phoneNumber" },
      appliedJobs: {
        $push: {
          candidateId: "$_id",
          jobId: "$jobId",
          stage: "$stage",
          ranking: "$screeningScore",
          createdAt: "$createdAt",
        },
      },
    },
  };
}

export function emailsFromTalentPoolIdentityKeys(
  identityKeys: string[]
): string[] {
  const emails: string[] = [];
  for (const key of identityKeys) {
    if (!key.startsWith(EMAIL_IDENTITY_PREFIX)) {
      continue;
    }
    const email = key.slice(EMAIL_IDENTITY_PREFIX.length).trim().toLowerCase();
    if (email) {
      emails.push(email);
    }
  }
  return [...new Set(emails)];
}

function phoneDigitsFromTalentPoolIdentityKeys(
  identityKeys: string[]
): string[] {
  const phones: string[] = [];
  for (const key of identityKeys) {
    if (!key.startsWith(PHONE_IDENTITY_PREFIX)) {
      continue;
    }
    const digits = key.slice(PHONE_IDENTITY_PREFIX.length).replace(/\D/g, "");
    if (digits.length >= TALENT_POOL_MIN_PHONE_DIGITS) {
      phones.push(digits);
    }
  }
  return [...new Set(phones)];
}

function buildLeanEmailLowerPageGroupStage(): PipelineStage {
  return {
    $group: {
      _id: "$emailLower",
      email: { $first: "$email" },
      phoneNumber: { $first: "$phoneNumber" },
      latestCreatedAt: { $max: "$createdAt" },
    },
  };
}

function buildEmailLowerIdentityKeyProjectStage(): PipelineStage {
  return {
    $project: {
      _id: { $concat: [EMAIL_IDENTITY_PREFIX, "$_id"] },
      email: 1,
      phoneNumber: 1,
      latestCreatedAt: 1,
    },
  };
}

export function buildTalentPoolPipelines(params: {
  matchStage: Record<string, unknown>;
  sourcedJobIds: unknown[];
  hasSourcingFilter: boolean;
  page: number;
  limit: number;

  identityMode?: "emailLower" | "full";
}): { listPipeline: PipelineStage[]; countPipeline: PipelineStage[] } {
  const pageMatch = params.hasSourcingFilter
    ? { ...params.matchStage, jobId: { $in: params.sourcedJobIds } }
    : params.matchStage;
  const identityMode = params.identityMode ?? "full";

  if (identityMode === "emailLower") {
    const listPipeline: PipelineStage[] = [
      { $match: pageMatch },
      buildLeanEmailLowerPageGroupStage(),
      buildEmailLowerIdentityKeyProjectStage(),
      { $sort: { latestCreatedAt: -1 } },
      { $skip: (params.page - 1) * params.limit },
      { $limit: params.limit },
    ];
    const countPipeline: PipelineStage[] = [
      { $match: pageMatch },
      { $group: { _id: "$emailLower" } },
      { $count: "total" },
    ];
    return { listPipeline, countPipeline };
  }

  const identityStages = buildTalentPoolIdentityKeyStages();
  const listPipeline: PipelineStage[] = [
    { $match: pageMatch },
    ...identityStages,
    buildLeanIdentityPageGroupStage(),
    { $sort: { latestCreatedAt: -1 } },
    { $skip: (params.page - 1) * params.limit },
    { $limit: params.limit },
  ];

  const countPipeline: PipelineStage[] = [
    { $match: pageMatch },
    ...identityStages,
    buildCountIdentityGroupStage(),
    { $count: "total" },
  ];

  return { listPipeline, countPipeline };
}

export function buildTalentPoolHydratePipeline(params: {
  jobIds: unknown[];
  identityKeys: string[];
}): PipelineStage[] {
  const emails = emailsFromTalentPoolIdentityKeys(params.identityKeys);
  const phoneDigits = phoneDigitsFromTalentPoolIdentityKeys(
    params.identityKeys
  );

  if (emails.length > 0 && phoneDigits.length === 0) {
    return [
      {
        $match: {
          jobId: { $in: params.jobIds },
          emailLower: { $in: emails },
        },
      },
      buildHydrateAppliedJobsByEmailLowerGroupStage(),
      {
        $project: {
          _id: { $concat: [EMAIL_IDENTITY_PREFIX, "$_id"] },
          email: 1,
          phoneNumber: 1,
          appliedJobs: 1,
        },
      },
    ];
  }

  if (emails.length === 0 && phoneDigits.length === 0) {
    return [{ $match: { _id: { $in: [] } } }];
  }

  const identityOr: Record<string, unknown>[] = [];
  if (emails.length > 0) {
    identityOr.push({ emailLower: { $in: emails } });
  }
  if (phoneDigits.length > 0) {
    for (const field of TALENT_POOL_PHONE_FIELD_PATHS) {
      identityOr.push({
        [field]: {
          $regex: phoneDigits.map((d) => escapeRegExp(d)).join("|"),
        },
      });
    }
  }

  return [
    {
      $match: {
        jobId: { $in: params.jobIds },
        ...(identityOr.length > 0 ? { $or: identityOr } : {}),
      },
    },
    ...buildTalentPoolIdentityKeyStages(),
    { $match: { talentPoolIdentityKey: { $in: params.identityKeys } } },
    buildHydrateAppliedJobsGroupStage(),
  ];
}

export interface TalentPoolClassicExportRow {
  email: string;
  phoneNumber?: string;
  firstName?: string;
  lastName?: string;
  experienceDetails?: string;
  currentEmployer?: string;
  currentDesignation?: string;
  educationalDetails?: string;
  skills?: string[];
}

function buildGroupByIdentityForExportStage(): PipelineStage {
  return {
    $group: {
      _id: "$talentPoolIdentityKey",
      email: { $first: "$email" },
      phoneNumber: { $first: "$phoneNumber" },
      firstName: { $first: "$firstName" },
      lastName: { $first: "$lastName" },
      experienceDetails: { $first: "$experienceDetails" },
      currentEmployer: { $first: "$currentEmployer" },
      currentDesignation: { $first: "$currentDesignation" },
      educationalDetails: { $first: "$educationalDetails" },
      skills: { $first: "$cvGrading.profile_details.technical_skill" },
      latestCreatedAt: { $max: "$createdAt" },
      appliedJobs: {
        $push: {
          jobId: "$jobId",
        },
      },
    },
  };
}

export function buildTalentPoolClassicExportPipeline(params: {
  matchStage: Record<string, unknown>;
  sourcedJobIds: unknown[];
  hasSourcingFilter: boolean;
  limit: number;
}): PipelineStage[] {
  const identityStages = buildTalentPoolIdentityKeyStages();
  const sourcingMatchStage: PipelineStage | null = params.hasSourcingFilter
    ? { $match: { "appliedJobs.jobId": { $in: params.sourcedJobIds } } }
    : null;

  return [
    { $match: params.matchStage },
    ...identityStages,
    buildGroupByIdentityForExportStage(),
    ...(sourcingMatchStage ? [sourcingMatchStage] : []),
    { $sort: { latestCreatedAt: -1 } },
    { $limit: params.limit },
    {
      $project: {
        _id: 0,
        email: 1,
        phoneNumber: 1,
        firstName: 1,
        lastName: 1,
        experienceDetails: 1,
        currentEmployer: 1,
        currentDesignation: 1,
        educationalDetails: 1,
        skills: 1,
      },
    },
  ];
}

export interface JobOwnerMeta {
  title: string;
  ownerUserId: string;
  ownerName: string;
}

export function buildJobOwnerMap(
  jobs: Array<{
    _id: { toString(): string };
    job_title?: string;
    added_by?: { toString(): string };
  }>,
  nameByUserId: Map<string, string>
): Map<string, JobOwnerMeta> {
  const jobOwnerMap = new Map<string, JobOwnerMeta>();
  for (const job of jobs) {
    const ownerUserId = job.added_by?.toString() || "";
    const ownerName = nameByUserId.get(ownerUserId) || "";
    jobOwnerMap.set(job._id.toString(), {
      title: job.job_title || "",
      ownerUserId,
      ownerName,
    });
  }
  return jobOwnerMap;
}
