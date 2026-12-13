import type { AllJobsQuery, JobListingRow } from "@hirelens/contracts/rest-jobs";
import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";
import { JobDescription } from "../model/job-description.model";
import { buildJobListingDisplayFields } from "../utils/job-display.util";
import { jobTypeTokenPattern } from "../utils/job-type-token-pattern.util";
import { sanitizeCompanyName } from "../utils/sanitize-company-name.util";

import {
  countDocumentsJobDescriptions,
  findActiveJobListingRows,
} from "./job-description.queries";
import { findOrganisationsByIds } from "./organisation.queries";
import { findUserHrsWithOrgByUserIds } from "./user-hr.queries";

interface MongoFilter {
  status: { $in: string[] };
  $or?: unknown[];
  $and?: unknown[];
  job_type?: { $in: string[] } | RegExp;
  job_location?: unknown;
  createdAt?: unknown;
  [key: string]: unknown;
}

const splitList = (value: string | undefined): string[] =>
  value ? value.split(",") : [];

const buildExperienceCondition = (minExp: number, maxExp: number) => ({
  $expr: {
    $and: [
      {
        $cond: [
          { $eq: ["$experience_param", "Months"] },
          {
            $lte: [
              {
                $divide: [
                  {
                    $convert: {
                      input: "$min_experience",
                      to: "double",
                      onError: 0,
                      onNull: 0,
                    },
                  },
                  12,
                ],
              },
              maxExp,
            ],
          },
          {
            $lte: [
              {
                $convert: {
                  input: "$min_experience",
                  to: "double",
                  onError: 0,
                  onNull: 0,
                },
              },
              maxExp,
            ],
          },
        ],
      },
      {
        $cond: [
          { $eq: ["$experience_param", "Months"] },
          {
            $gte: [
              {
                $cond: [
                  {
                    $eq: [
                      {
                        $divide: [
                          {
                            $convert: {
                              input: "$max_experience",
                              to: "double",
                              onError: 100,
                              onNull: 100,
                            },
                          },
                          12,
                        ],
                      },
                      0,
                    ],
                  },
                  100,
                  {
                    $divide: [
                      {
                        $convert: {
                          input: "$max_experience",
                          to: "double",
                          onError: 100,
                          onNull: 100,
                        },
                      },
                      12,
                    ],
                  },
                ],
              },
              minExp,
            ],
          },
          {
            $gte: [
              {
                $cond: [
                  {
                    $eq: [
                      {
                        $convert: {
                          input: "$max_experience",
                          to: "double",
                          onError: 100,
                          onNull: 100,
                        },
                      },
                      0,
                    ],
                  },
                  100,
                  {
                    $convert: {
                      input: "$max_experience",
                      to: "double",
                      onError: 100,
                      onNull: 100,
                    },
                  },
                ],
              },
              minExp,
            ],
          },
        ],
      },
    ],
  },
});

const parseExperienceRange = (
  range: string
): { minExp: number; maxExp: number } | null => {
  const ranges: Record<string, { minExp: number; maxExp: number }> = {
    "0-1 Years": { minExp: 0, maxExp: 1 },
    "1-3 Years": { minExp: 1, maxExp: 3 },
    "3-5 Years": { minExp: 3, maxExp: 5 },
    "5+ Years": { minExp: 5, maxExp: 100 },
  };
  return ranges[range] || null;
};

const buildExperienceFilters = (experienceFilter: string[]): unknown[] =>
  experienceFilter
    .map((range) => {
      const parsed = parseExperienceRange(range);
      if (!parsed) {
        return null;
      }

      return buildExperienceCondition(parsed.minExp, parsed.maxExp);
    })
    .filter(Boolean);

const parseDateRange = (dateRange: string): Date => {
  const now = new Date();
  const ranges: Record<string, number> = {
    last_24_hours: 24 * 60 * 60 * 1000,
    last_3_days: 3 * 24 * 60 * 60 * 1000,
    last_7_days: 7 * 24 * 60 * 60 * 1000,
    last_14_days: 14 * 24 * 60 * 60 * 1000,
    last_30_days: 30 * 24 * 60 * 60 * 1000,
  };
  const offset = ranges[dateRange];
  return offset ? new Date(now.getTime() - offset) : new Date(0);
};

const buildDateFilters = (datePostedFilter: string[]): unknown[] => {
  const now = new Date();
  return datePostedFilter.map((dateRange) => {
    const startDate = parseDateRange(dateRange);

    return { createdAt: { $gte: startDate, $lte: now } };
  });
};

const applyFilterConditions = (
  query: MongoFilter,
  conditions: unknown[],
  isDateFilter: boolean
): MongoFilter => {
  if (conditions.length === 0) {
    return query;
  }

  if (query.$or && isDateFilter) {
    const { $or: existingOr, ...rest } = query;

    return { ...rest, $and: [{ $or: existingOr }, { $or: conditions }] };
  }
  if (!query.$or) {
    query.$or = conditions;
  }
  return query;
};

function resolveOrgIdString(orgId: unknown): string | null {
  if (!orgId) {
    return null;
  }
  if (typeof orgId === "object" && "_id" in orgId) {
    return String((orgId as { _id: unknown })._id);
  }
  return String(orgId);
}

function compactProfile(overrides: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(overrides).filter(
      ([, value]) =>
        value !== null &&
        value !== undefined &&
        (typeof value !== "string" || value.trim() !== "")
    )
  );
}

function selectOrganisationProfile(
  organisation: Record<string, unknown> | null | undefined,
  _profileIndex: number,
  profileId?: string | null,
  profileName?: string | null
): Record<string, unknown> | null {
  if (!organisation) {
    return null;
  }
  const profiles = organisation.organizationProfiles;
  const profileRows = Array.isArray(profiles)
    ? (profiles as Record<string, unknown>[])
    : [];
  const name = (
    profileName ||
    (typeof organisation.organization_name === "string"
      ? organisation.organization_name
      : "")
  )
    .trim()
    .toLowerCase();
  const matches = profileId
    ? profileRows.filter((profile) => profile.profileId === profileId)
    : profileRows.filter(
        (profile) =>
          typeof profile.organization_name === "string" &&
          profile.organization_name.trim().toLowerCase() === name &&
          name
      );
  const overrides = matches.length === 1 ? matches[0] : null;
  if (!overrides) {
    return profileId || profileName?.trim() || matches.length > 1
      ? null
      : organisation;
  }
  return { ...organisation, ...compactProfile(overrides) };
}

const applySearchFilter = (query: MongoFilter, searchTerm: string): void => {
  if (!searchTerm.trim()) {
    return;
  }

  const searchRegex = new RegExp(escapeRegExp(searchTerm.trim()), "i");
  const searchCondition = {
    $or: [{ job_title: searchRegex }, { job_description: searchRegex }],
  };

  if (query.$or) {
    const existingOr = query.$or;

    const { $or: _, ...queryWithoutOr } = query;

    for (const key of Object.keys(query)) {
      delete query[key];
    }
    Object.assign(query, queryWithoutOr);

    if (query.$and) {
      query.$and.push({ $or: existingOr });
      query.$and.push(searchCondition);
    } else {
      query.$and = [{ $or: existingOr }, searchCondition];
    }
  } else {
    query.$or = [{ job_title: searchRegex }, { job_description: searchRegex }];
  }
};

function buildActiveJobListingsFilter(input: AllJobsQuery): MongoFilter {
  const experienceFilter = splitList(input.experienceFilter);
  const jobTypeFilter = splitList(input.jobTypeFilter);
  const locationFilter = splitList(input.locationFilter);
  const datePostedFilter = splitList(input.datePostedFilter);
  const searchTerm = input.searchTerm || "";

  let query: MongoFilter = { status: { $in: ["active"] } };

  if (experienceFilter.length > 0) {
    const expConditions = buildExperienceFilters(experienceFilter);
    if (expConditions.length > 0) {
      query.$or = expConditions;
    }
  }

  if (jobTypeFilter.length > 0) {
    const typePattern = jobTypeFilter
      .map((type) => jobTypeTokenPattern(type))
      .filter((pattern) => pattern.length > 0)
      .join("|");
    if (typePattern) {
      query.job_type = new RegExp(`\\b(?:${typePattern})\\b`, "i");
    }
  }

  if (locationFilter.length > 0) {
    const locationRegexString = locationFilter
      .map((loc) => `\\b${escapeRegExp(loc.trim())}\\b`)
      .join("|");
    query.job_location = new RegExp(locationRegexString, "i");
  }

  if (datePostedFilter.length > 0) {
    query = applyFilterConditions(
      query,
      buildDateFilters(datePostedFilter),
      true
    );
  }

  applySearchFilter(query, searchTerm);
  return query;
}

interface SkillLabelItem {
  priority?: string;
  shortFormOfSkill?: string;
  skill?: string;
}

interface JdGradingFields {
  technicalSkills?: SkillLabelItem[];
  experience?: SkillLabelItem[];
  education?: SkillLabelItem[];
  softSkills?: SkillLabelItem[];
}

type JdGradingLike = JdGradingFields | null | undefined;

const MUST_HAVE_PRIORITIES = new Set(["Very Important", "High"]);
const IMPORTANT_PRIORITIES = new Set(["Important"]);

function skillLabel(item: SkillLabelItem): string {
  return (item.shortFormOfSkill || item.skill || "").trim();
}

function tryAddSkillLabel(
  item: SkillLabelItem,
  priorities: Set<string>,
  seen: Set<string>,
  skills: string[]
): boolean {
  if (!priorities.has(item.priority || "")) {
    return false;
  }
  const label = skillLabel(item);
  if (!label) {
    return false;
  }
  const key = label.toLowerCase();
  if (seen.has(key)) {
    return false;
  }
  seen.add(key);
  skills.push(label);
  return true;
}

function extractByPriorities(
  jdGrading: JdGradingLike,
  priorities: Set<string>,
  limit = 20
): string[] {
  if (!jdGrading) {
    return [];
  }

  const groups = [
    jdGrading.technicalSkills,
    jdGrading.experience,
    jdGrading.education,
    jdGrading.softSkills,
  ];
  const skills: string[] = [];
  const seen = new Set<string>();

  for (const group of groups) {
    if (!Array.isArray(group)) {
      continue;
    }
    for (const item of group) {
      if (!item) {
        continue;
      }
      if (
        tryAddSkillLabel(item, priorities, seen, skills) &&
        skills.length >= limit
      ) {
        return skills;
      }
    }
  }

  return skills;
}

function extractJobSkillLabels(jdGrading: JdGradingLike): {
  mustHaveSkills: string[];
  importantToHaveSkills: string[];
} {
  return {
    mustHaveSkills: extractByPriorities(jdGrading, MUST_HAVE_PRIORITIES),
    importantToHaveSkills: extractByPriorities(jdGrading, IMPORTANT_PRIORITIES),
  };
}

export async function findActiveJobListings(
  input: AllJobsQuery & { page: number; limit: number }
): Promise<{ jobs: JobListingRow[]; total: number }> {
  const { page, limit } = input;
  const skip = (page - 1) * limit;

  const baseQuery = buildActiveJobListingsFilter(input);
  const queryFilter: Record<string, unknown> = baseQuery;
  const [total, jobs] = await Promise.all([
    countDocumentsJobDescriptions(queryFilter),
    findActiveJobListingRows(queryFilter, skip, limit),
  ]);

  if (jobs.length === 0) {
    return { jobs: [], total };
  }

  const hrUserIds = [
    ...new Set(jobs.map((job) => job.added_by?.toString()).filter(Boolean)),
  ];

  const hrsWithOrganisation =
    hrUserIds.length > 0 ? await findUserHrsWithOrgByUserIds(hrUserIds) : [];
  const userHrMap = new Map(
    hrsWithOrganisation.map((hr) => [hr.userId?.toString(), hr])
  );

  const orgIds = [
    ...new Set(
      [
        ...hrsWithOrganisation.map((hr) =>
          resolveOrgIdString(hr.organisationId)
        ),
        ...jobs.map((job) => resolveOrgIdString(job.organisationId)),
      ].filter((id): id is string => Boolean(id))
    ),
  ];
  const allOrganisations =
    orgIds.length > 0
      ? await findOrganisationsByIds(orgIds).lean<
          Array<{ _id: { toString(): string } } & Record<string, unknown>>
        >()
      : [];
  const organisationMap = new Map(
    allOrganisations.map((org) => [org._id.toString(), org])
  );

  const rows = jobs.map((job) => {
    const userHr = userHrMap.get(job.added_by?.toString());
    const orgIdStr =
      resolveOrgIdString(job.organisationId) ||
      resolveOrgIdString(userHr?.organisationId);
    const organisation = orgIdStr ? organisationMap.get(orgIdStr) : null;

    const profileIndex =
      typeof job.organizationProfileIndex === "number"
        ? job.organizationProfileIndex
        : 0;
    const selectedOrganisationProfile = selectOrganisationProfile(
      organisation,
      profileIndex,
      job.organizationProfileId,
      job.organizationProfileName
    );

    const { mustHaveSkills, importantToHaveSkills } = extractJobSkillLabels(
      (job as { jdGrading?: JdGradingLike }).jdGrading
    );
    const { jdGrading: _strippedJdGrading, ...jobWithoutGrading } = job as {
      jdGrading?: unknown;
    } & typeof job;

    const source = job as Record<string, unknown>;
    const companyName = sanitizeCompanyName(
      selectedOrganisationProfile?.organization_name as string | null
    );
    return {
      ...jobWithoutGrading,
      _id: String(job._id),
      mustHaveSkills,
      importantToHaveSkills,
      companyName,
      companyProfilePicture: companyName
        ? ((selectedOrganisationProfile?.profilePicture as string | null) ??
          null)
        : null,
      idealCandidateSummary: job.idealCandidateSummary || "",
      ...buildJobListingDisplayFields({
        min_salary_range: source.min_salary_range as string | null | undefined,
        max_salary_range: source.max_salary_range as string | null | undefined,
        salary_param: source.salary_param as string | null | undefined,
        should_salary_visible: source.should_salary_visible as
          | boolean
          | null
          | undefined,
        min_experience: source.min_experience as string | null | undefined,
        max_experience: source.max_experience as string | null | undefined,
        experience_param: source.experience_param as string | null | undefined,
        createdAt: source.createdAt as string | undefined,
      }),
    };
  });

  return { jobs: rows as JobListingRow[], total };
}

export function findJobsForRecruiters(recruiterIds: unknown[]) {
  return JobDescription.find({ added_by: { $in: recruiterIds } }, "_id", {
    lean: true,
  });
}

