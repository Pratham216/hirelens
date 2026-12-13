import { buildClientAllowedStageMatch } from "@constants/client-pipeline-stages";
import { CLIENT_NOT_SHORTLISTED_MARKER } from "@hirelens/contracts/hiring-stages";
import mongoose, { type PipelineStage } from "mongoose";
import type { JobApplication } from "../model/job-application.model";
import { buildIstDateRangeBounds } from "../utils/build-ist-date-range-bounds.util";
import { buildHiringStageFilterCondition } from "../utils/expand-hiring-stages-for-filter.util";
import { normalizeNoticePeriod } from "../utils/normalize-notice-period.util";

export interface JobDetailsFilters {
  locationFilter?: string;
  searchTerm?: string;
  selectedStages?: string[];
  dateRange?: { from: string; to: string };
  experience?: { min?: string | number; max?: string | number };
  currentSalary?: { min?: string | number; max?: string | number };
  expectedSalary?: { min?: string | number; max?: string | number };
  aiInterviewScore?: {
    min?: string | number;
    max?: string | number;
    pendingOnly?: boolean;
  };
  location?: string[];
  gender?: string[];
  noticePeriod?: string[];
  collegeTier?: string[];
  customFilters?: Array<{ question: string; values: string[] }>;
  [key: string]: unknown;
}

type JobAppFilter = mongoose.FilterQuery<typeof JobApplication>;

const ESCAPE_REGEX = /[.*+?^${}()|[\]\\]/g;
const escapeRegExp = (value: string): string =>
  value.replace(ESCAPE_REGEX, "\\$&");

const MISSING_STRING_VALUES = [null, "", "N/A", "Not Available", "n/a"];

const NOTICE_PERIOD_QUESTION_REGEX =
  /^(what is your notice period\?|when can you join\?)$/i;

const COLLEGE_TIER_QUESTION = "What is your college tier?";

const buildMinMaxFilter = (
  range: { min?: string | number; max?: string | number } | undefined
): { $gte?: number; $lte?: number } | undefined => {
  if (!range) {
    return undefined;
  }
  const { min, max } = range;
  if (min === undefined && max === undefined) {
    return undefined;
  }
  const filter: { $gte?: number; $lte?: number } = {};
  if (min !== undefined && min !== "") {
    const minNum = Number(min);
    if (!Number.isNaN(minNum)) {
      filter.$gte = minNum;
    }
  }
  if (max !== undefined && max !== "") {
    const maxNum = Number(max);
    if (!Number.isNaN(maxNum)) {
      filter.$lte = maxNum;
    }
  }
  return Object.keys(filter).length > 0 ? filter : undefined;
};

const matchOrMissing = (
  field: string,
  match: Record<string, unknown>
): JobAppFilter => ({
  $or: [
    { [field]: { $in: MISSING_STRING_VALUES } },
    { [field]: { $exists: false } },
    { [field]: match },
  ],
});

const matchNumericOrMissing = (
  numericField: string,
  legacyField: string,
  range: { $gte?: number; $lte?: number }
): JobAppFilter => ({
  $or: [
    { [numericField]: { $in: [null, 0] } },
    { [legacyField]: { $in: ["", "N/A", "Not Available", "n/a"] } },
    { [numericField]: { $exists: false } },
    { [numericField]: range },
  ],
});

const missingScreeningAnswer = (
  question: string | RegExp,
  answeredValues: unknown[] = MISSING_STRING_VALUES
): JobAppFilter => ({
  screeningQuestions: {
    $not: {
      $elemMatch: {
        question:
          typeof question === "string" ? question : { $regex: question },
        answer: { $nin: answeredValues },
      },
    },
  },
});

const buildAIScoreFilter = (
  aiInterviewScore: JobDetailsFilters["aiInterviewScore"]
):
  | { $gte?: number; $lte?: number }
  | { $in: [null] }
  | { $exists: false }
  | undefined => {
  if (!aiInterviewScore) {
    return undefined;
  }
  const { min, max, pendingOnly } = aiInterviewScore;
  if (pendingOnly) {
    return { $in: [null] };
  }
  if (min === undefined && max === undefined) {
    return undefined;
  }
  const filter: { $gte?: number; $lte?: number } = {};
  if (min !== undefined && min !== "") {
    filter.$gte = (Number(min) - 0.5) / 10;
  }
  if (max !== undefined && max !== "") {
    filter.$lte = (Number(max) + 0.5) / 10;
  }
  return Object.keys(filter).length > 0 ? filter : undefined;
};

const buildAIScoreCondition = (
  aiInterviewScore: JobDetailsFilters["aiInterviewScore"]
): JobAppFilter | null => {
  const aiScoreFilter = buildAIScoreFilter(aiInterviewScore);
  if (aiScoreFilter === undefined) {
    return null;
  }
  if (aiInterviewScore?.pendingOnly) {
    return {
      $or: [
        { aiInterviewSummary: null },
        { aiInterviewSummary: { $exists: false } },
      ],
    };
  }
  return { aiInterviewSummary: aiScoreFilter };
};

const SEARCH_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "currentEmployer",
  "currentDesignation",
  "experienceDetails",
  "cvGrading.profile_details.college",
  "cvGrading.profile_details.education_degree_and_field_name",
  "resumeParsedData.educationDetails",
  "resumeParsedData.experienceDetails",
] as const;

const buildSearchCondition = (
  searchTerm: string | undefined
): JobAppFilter | null => {
  const normalizedSearch = searchTerm?.trim();
  if (!normalizedSearch) {
    return null;
  }
  const escapedSearch = escapeRegExp(normalizedSearch);
  const searchRegex = new RegExp(escapedSearch, "i");
  // Skill search: a skill extracted from the resume, or a job requirement
  // the AI rated as met by the resume evidence (not "Partial"/"Does Not Meet").
  const metSkill = {
    $elemMatch: { skill: searchRegex, criteria: { $in: ["Meets", "Exceeds"] } },
  };
  return {
    $or: [
      ...SEARCH_FIELDS.map((field) => ({ [field]: searchRegex })),
      { yearsOfExperienceText: searchRegex },
      { monthsOfExperienceText: searchRegex },
      { technicalSkill: searchRegex },
      { "cvGrading.technicalSkills": metSkill },
      { "cvGrading.experience": metSkill },
      { "cvGrading.softSkills": metSkill },
    ],
  };
};

export const JOB_DETAILS_FILTER_PROJECTION: PipelineStage.Project = {
  $project: {
    jobId: 1,
    stage: 1,
    rejectReason: 1,
    createdAt: 1,
    isOpened: 1,
    isImported: 1,
    sourcedFrom: 1,
    isBulkUploadApplication: 1,
    email: 1,
    firstName: 1,
    lastName: 1,
    currentEmployer: 1,
    currentDesignation: 1,
    experienceDetails: 1,
    "cvGrading.profile_details.college": 1,
    "cvGrading.profile_details.education_degree_and_field_name": 1,
    "resumeParsedData.educationDetails": 1,
    "resumeParsedData.experienceDetails": 1,
    technicalSkill: 1,
    "cvGrading.technicalSkills.skill": 1,
    "cvGrading.technicalSkills.criteria": 1,
    "cvGrading.experience.skill": 1,
    "cvGrading.experience.criteria": 1,
    "cvGrading.softSkills.skill": 1,
    "cvGrading.softSkills.criteria": 1,
    yearsOfExperience: 1,
    monthsOfExperience: 1,
    experienceMonths: 1,
    currentSalary: 1,
    expectedSalary: 1,
    currentSalaryNumeric: 1,
    expectedSalaryNumeric: 1,
    aiInterviewSummary: 1,
    screeningScore: 1,
    currentLocation: 1,
    gender: 1,
    expectedJoiningDays: 1,
    screeningQuestions: 1,
  },
};

const buildCustomFilters = (
  customFilters: { question: string; values: string[] }[] | undefined
): JobAppFilter[] => {
  if (!customFilters || customFilters.length === 0) {
    return [];
  }
  const filterConditions: JobAppFilter[] = [];
  for (const filter of customFilters) {
    if (filter.values && filter.values.length > 0) {
      const escapedQuestion = escapeRegExp(filter.question);
      const elemMatchConditions: JobAppFilter[] = [];
      for (const value of filter.values) {
        const escapedValue = escapeRegExp(value);

        elemMatchConditions.push(
          {
            screeningQuestions: {
              $elemMatch: {
                question: { $regex: `^${escapedQuestion}$`, $options: "i" },
                answer: value,
              },
            },
          },
          {
            screeningQuestions: {
              $elemMatch: {
                question: { $regex: `^${escapedQuestion}$`, $options: "i" },
                answer: { $regex: `^${escapedValue}$`, $options: "i" },
              },
            },
          },
          {
            screeningQuestions: {
              $elemMatch: {
                question: { $regex: `^${escapedQuestion}$`, $options: "i" },

                answer: {
                  $regex: `(^|,)\\s*${escapedValue}\\s*(,|$)`,
                  $options: "i",
                },
              },
            },
          }
        );
      }
      filterConditions.push({ $or: elemMatchConditions });
    }
  }
  return filterConditions;
};

const buildNoticePeriodConditions = (
  noticePeriod: string[] | undefined
): JobAppFilter[] => {
  if (!noticePeriod || noticePeriod.length === 0) {
    return [];
  }
  const uniqueNoticePeriod = [
    ...new Set(
      noticePeriod
        .map((value) => normalizeNoticePeriod(value))
        .filter((value) => value.length > 0)
    ),
  ];
  return [
    {
      screeningQuestions: {
        $elemMatch: {
          question: { $regex: NOTICE_PERIOD_QUESTION_REGEX },
          answer: { $in: uniqueNoticePeriod },
        },
      },
    },
    { expectedJoiningDays: { $in: uniqueNoticePeriod } },
  ];
};

const mergeFilters = (...filters: JobAppFilter[]): JobAppFilter => {
  const andConditions: JobAppFilter[] = [];
  for (const filter of filters) {
    if (!filter || Object.keys(filter).length === 0) {
      continue;
    }
    if (filter.$and && Array.isArray(filter.$and)) {
      andConditions.push(...filter.$and);
      const { $and: _, ...otherKeys } = filter as Record<string, unknown>;
      if (Object.keys(otherKeys).length > 0) {
        andConditions.push(otherKeys as JobAppFilter);
      }
    } else {
      andConditions.push(filter);
    }
  }
  if (andConditions.length === 0) {
    return {};
  }
  if (andConditions.length === 1) {
    return andConditions[0];
  }
  return { $and: andConditions };
};

const parseLocationFilterOptions = (locationFilter: unknown): string[] => {
  let selectedOptions: string[] = [];
  if (Array.isArray(locationFilter)) {
    selectedOptions = locationFilter;
  } else if (typeof locationFilter === "string" && locationFilter) {
    if (locationFilter.includes(",")) {
      selectedOptions = locationFilter.split(",").map((s) => s.trim());
    } else {
      selectedOptions = [locationFilter];
    }
  }
  return selectedOptions.filter((opt) => opt !== "All Candidates");
};

const UPLOADED_SOURCE_MATCH = {
  isBulkUploadApplication: true,
  isImported: { $ne: true },
  sourcedFrom: { $ne: "Job Import" },
};
const IMPORTED_SOURCE_MATCH = {
  $or: [{ isImported: true }, { sourcedFrom: "Job Import" }],
};
const INCOMING_SOURCE_MATCH = {
  isBulkUploadApplication: { $ne: true },
  isImported: { $ne: true },
  sourcedFrom: { $ne: "Job Import" },
};

const buildSourceFilterBranches = (
  selectedOptions: string[],
  commonFilters: JobAppFilter,
  incomingOnlyFilters: JobAppFilter,
  uploadedFilters: JobAppFilter
): JobAppFilter[] => {
  const hasNew = selectedOptions.includes("New");
  const hasUploaded = selectedOptions.includes("Uploaded");
  const hasIncoming = selectedOptions.includes("Incoming Leads");
  const hasImported = selectedOptions.includes("Imported");
  const orBranches: JobAppFilter[] = [];
  if (hasUploaded || hasNew) {
    orBranches.push(
      mergeFilters(
        UPLOADED_SOURCE_MATCH,
        commonFilters,
        uploadedFilters,
        hasUploaded ? {} : { isOpened: { $ne: true } }
      )
    );
  }
  if (hasImported || hasNew) {
    orBranches.push(
      mergeFilters(
        IMPORTED_SOURCE_MATCH,
        commonFilters,
        uploadedFilters,
        hasImported ? {} : { isOpened: { $ne: true } }
      )
    );
  }
  if (hasIncoming || hasNew) {
    orBranches.push(
      mergeFilters(
        INCOMING_SOURCE_MATCH,
        commonFilters,
        incomingOnlyFilters,
        hasIncoming ? {} : { isOpened: { $ne: true } }
      )
    );
  }
  return orBranches;
};

export const applyAllowedStagesToMatch = (
  matchQuery: Record<string, unknown>,
  allowedStages?: string[]
): void => {
  if (!allowedStages || allowedStages.length === 0) {
    return;
  }

  if (allowedStages.includes("Rejected")) {
    Object.assign(
      matchQuery,
      buildClientAllowedStageMatch(CLIENT_NOT_SHORTLISTED_MARKER)
    );
    return;
  }
  matchQuery.stage = { $in: allowedStages };
};

const buildCommonFilters = (
  filters: JobDetailsFilters,
  exclude: string[] = []
): JobAppFilter => {
  const andConditions: JobAppFilter[] = [];
  const experienceFilter = buildMinMaxFilter(filters.experience);
  if (experienceFilter !== undefined) {
    andConditions.push({ effectiveYearsOfExperience: experienceFilter });
  }
  const aiScoreCondition = buildAIScoreCondition(filters.aiInterviewScore);
  if (aiScoreCondition) {
    andConditions.push(aiScoreCondition);
  }

  if (filters.dateRange?.from && filters.dateRange?.to) {
    const { from, to } = buildIstDateRangeBounds(
      filters.dateRange.from,
      filters.dateRange.to
    );
    andConditions.push({ createdAt: { $gte: from, $lte: to } });
  }
  const searchCondition = buildSearchCondition(filters.searchTerm);
  if (searchCondition) {
    andConditions.push(searchCondition);
  }

  if (
    !exclude.includes("stage") &&
    filters.selectedStages &&
    filters.selectedStages.length > 0
  ) {
    const stageCondition = buildHiringStageFilterCondition(
      filters.selectedStages
    );
    if (stageCondition) {
      andConditions.push(stageCondition);
    }
  }
  return mergeFilters(...andConditions);
};

const exactLocationRegexes = (location: string[]): RegExp[] =>
  location.map((l: string) => new RegExp(`^${l}$`, "i"));

const salaryVariant = (
  range: { min?: string | number; max?: string | number } | undefined,
  numericField: "currentSalaryNumeric" | "expectedSalaryNumeric",
  legacyField: "currentSalary" | "expectedSalary",
  missingTolerant: boolean
): JobAppFilter | null => {
  const salaryFilter = buildMinMaxFilter(range);
  if (salaryFilter === undefined) {
    return null;
  }
  return missingTolerant
    ? matchNumericOrMissing(numericField, legacyField, salaryFilter)
    : { [numericField]: salaryFilter };
};

const noticeVariant = (
  filters: JobDetailsFilters,
  missingTolerant: boolean
): JobAppFilter | null => {
  const noticePeriodConditions = buildNoticePeriodConditions(
    filters.noticePeriod
  );
  if (noticePeriodConditions.length === 0) {
    return null;
  }
  if (missingTolerant) {
    noticePeriodConditions.push({
      $and: [
        {
          $or: [
            { expectedJoiningDays: { $in: MISSING_STRING_VALUES } },
            { expectedJoiningDays: { $exists: false } },
          ],
        },
        missingScreeningAnswer(NOTICE_PERIOD_QUESTION_REGEX),
      ],
    });
  }
  return { $or: noticePeriodConditions };
};

const customVariants = (
  filters: JobDetailsFilters,
  missingTolerant: boolean
): JobAppFilter[] => {
  if (!missingTolerant) {
    return buildCustomFilters(filters.customFilters);
  }
  const conditions: JobAppFilter[] = [];
  for (const custom of filters.customFilters ?? []) {
    if (!custom?.values?.length) {
      continue;
    }
    const [matchCond] = buildCustomFilters([custom]);
    if (!matchCond) {
      continue;
    }
    conditions.push({
      $or: [
        missingScreeningAnswer(
          new RegExp(`^${escapeRegExp(custom.question)}$`, "i")
        ),
        matchCond,
      ],
    });
  }
  return conditions;
};

const buildVariantFilters = (
  filters: JobDetailsFilters,
  missingTolerant: boolean
): JobAppFilter => {
  const andConditions: JobAppFilter[] = [];
  if (filters.location && filters.location.length > 0) {
    const locationMatch = { $in: exactLocationRegexes(filters.location) };
    andConditions.push(
      missingTolerant
        ? matchOrMissing("currentLocation", locationMatch)
        : { currentLocation: locationMatch }
    );
  }
  if (filters.gender && filters.gender.length > 0) {
    const genderMatch = { $in: filters.gender };
    andConditions.push(
      missingTolerant
        ? matchOrMissing("gender", genderMatch)
        : { gender: genderMatch }
    );
  }
  const currentSalaryCondition = salaryVariant(
    filters.currentSalary,
    "currentSalaryNumeric",
    "currentSalary",
    missingTolerant
  );
  if (currentSalaryCondition) {
    andConditions.push(currentSalaryCondition);
  }
  const expectedSalaryCondition = salaryVariant(
    filters.expectedSalary,
    "expectedSalaryNumeric",
    "expectedSalary",
    missingTolerant
  );
  if (expectedSalaryCondition) {
    andConditions.push(expectedSalaryCondition);
  }
  const noticeCondition = noticeVariant(filters, missingTolerant);
  if (noticeCondition) {
    andConditions.push(noticeCondition);
  }
  if (filters.collegeTier && filters.collegeTier.length > 0) {
    const collegeMatch = {
      screeningQuestions: {
        $elemMatch: {
          question: COLLEGE_TIER_QUESTION,
          answer: { $in: filters.collegeTier },
        },
      },
    };
    andConditions.push(
      missingTolerant
        ? { $or: [missingScreeningAnswer(COLLEGE_TIER_QUESTION), collegeMatch] }
        : collegeMatch
    );
  }
  andConditions.push(...customVariants(filters, missingTolerant));
  return mergeFilters(...andConditions);
};

export const buildFilterQuery = (
  jobId: string,
  filters: JobDetailsFilters,
  exclude: string[] = [],
  allowedStages?: string[]
): JobAppFilter => {
  const baseQuery: JobAppFilter = {
    jobId: new mongoose.Types.ObjectId(jobId),
  };
  applyAllowedStagesToMatch(
    baseQuery as Record<string, unknown>,
    allowedStages
  );
  if (!filters) {
    return baseQuery;
  }
  const selectedOptions = parseLocationFilterOptions(filters.locationFilter);
  const commonFilters = buildCommonFilters(filters, exclude);
  const incomingOnlyFilters = buildVariantFilters(filters, false);
  const uploadedFilters = buildVariantFilters(filters, true);

  const hasSourceFilter =
    !exclude.includes("source") && selectedOptions.length > 0;
  if (!hasSourceFilter) {
    const hasIncomingOnlyFilters = Object.keys(incomingOnlyFilters).length > 0;
    const hasUploadedFilters = Object.keys(uploadedFilters).length > 0;
    if (!(hasIncomingOnlyFilters || hasUploadedFilters)) {
      return mergeFilters(baseQuery, commonFilters);
    }
    return mergeFilters(baseQuery, {
      $or: [
        mergeFilters(UPLOADED_SOURCE_MATCH, commonFilters, uploadedFilters),
        mergeFilters(IMPORTED_SOURCE_MATCH, commonFilters, uploadedFilters),
        mergeFilters(INCOMING_SOURCE_MATCH, commonFilters, incomingOnlyFilters),
      ],
    });
  }

  const orBranches = buildSourceFilterBranches(
    selectedOptions,
    commonFilters,
    incomingOnlyFilters,
    uploadedFilters
  );
  if (orBranches.length === 0) {
    return mergeFilters(baseQuery, commonFilters);
  }
  if (orBranches.length === 1) {
    return mergeFilters(baseQuery, orBranches[0]);
  }
  return mergeFilters(baseQuery, { $or: orBranches });
};

const searchTextOf = (field: string) => ({
  $convert: { input: field, to: "string", onError: "", onNull: "" },
});

export const buildEffectiveExperienceAddFields = (): PipelineStage => {
  return {
    $addFields: {
      yearsOfExperienceText: searchTextOf("$yearsOfExperience"),
      monthsOfExperienceText: searchTextOf("$monthsOfExperience"),
      effectiveYearsOfExperience: {
        $let: {
          vars: {
            monthsDirect: {
              $convert: {
                input: "$experienceMonths",
                to: "double",
                onError: null,
                onNull: null,
              },
            },
            yearsDirect: {
              $convert: {
                input: "$yearsOfExperience",
                to: "double",
                onError: null,
                onNull: null,
              },
            },
            monthsFallback: {
              $convert: {
                input: "$monthsOfExperience",
                to: "double",
                onError: null,
                onNull: null,
              },
            },
          },
          in: {
            $cond: [
              { $ne: ["$$monthsDirect", null] },
              { $divide: ["$$monthsDirect", 12] },
              {
                $cond: [
                  {
                    $or: [
                      { $ne: ["$$yearsDirect", null] },
                      { $ne: ["$$monthsFallback", null] },
                    ],
                  },
                  {
                    $divide: [
                      {
                        $add: [
                          {
                            $multiply: [{ $ifNull: ["$$yearsDirect", 0] }, 12],
                          },
                          { $ifNull: ["$$monthsFallback", 0] },
                        ],
                      },
                      12,
                    ],
                  },
                  null,
                ],
              },
            ],
          },
        },
      },
    },
  };
};
