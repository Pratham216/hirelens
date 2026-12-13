import type { IScreeningCriteriaData } from "../../types/common-imodels-i-screening-criteria-data.type";
import type { IJdData } from "../../types/common-imodels-i-jd-upload-data.type";
import { normalizeJobTypes } from "../../utils/normalize-job-type.util";
import {
  calculateTotalMarksFromGrading,
  normalizeJdGrading,
} from "./jd-grading.service";

export const validateJobData = (jdData: IJdData): void => {
  if (jdData.job_title === undefined || jdData.job_title === null) {
    return;
  }
  if (jdData.experience_min === undefined || jdData.experience_min === null) {
    return;
  }
};

const mapCriteriaQuestions = (
  items: Array<{ question?: string; importance?: string }> | undefined
): Array<{ question: string; importance: string }> =>
  items?.map((item) => ({
    question: item.question || "",
    importance: item.importance || "",
  })) ?? [];

export const buildCriteriaQuestions = (
  screeningCriteriaData: IScreeningCriteriaData
): {
  experience: Array<{ question: string; importance: string }>;
  education: Array<{ question: string; importance: string }>;
  technical: Array<{ question: string; importance: string }>;
  softskill: Array<{ question: string; importance: string }>;
} => ({
  experience: mapCriteriaQuestions(screeningCriteriaData.experience),
  education: mapCriteriaQuestions(screeningCriteriaData.education),
  technical: mapCriteriaQuestions(screeningCriteriaData.technical),
  softskill: mapCriteriaQuestions(screeningCriteriaData.softskill),
});

export interface JobPostingPayload {
  jdDataPayload: IJdData;
  screeningCriteriaDataPayload: IScreeningCriteriaData;
  jdGrading?: Record<string, unknown> & { idealCandidateSummary?: unknown };
  requestedOrganizationProfileIndex: number;
  requestedOrganizationProfileId?: string;
}

const parseOrganizationProfileIndex = (rawValue: unknown): number => {
  const parsed = Number.parseInt(String(rawValue ?? "0"), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

export const extractJobPostingPayload = (
  body: Record<string, unknown>
): JobPostingPayload => {
  const { jdData, screeningCriteriaData, jdGrading } =
    body as {
      jdData?: IJdData;
      screeningCriteriaData?: IScreeningCriteriaData;
      jdGrading?: JobPostingPayload["jdGrading"];
    };
  return {
    jdDataPayload: (jdData ?? {}) as IJdData,
    screeningCriteriaDataPayload: (screeningCriteriaData ??
      {}) as IScreeningCriteriaData,
    jdGrading,
    requestedOrganizationProfileIndex: parseOrganizationProfileIndex(
      body.organizationProfileIndex
    ),
    requestedOrganizationProfileId:
      typeof body.organizationProfileId === "string"
        ? body.organizationProfileId
        : undefined,
  };
};

export const prepareNormalizedGrading = (
  jdGrading:
    | (Record<string, unknown> & { idealCandidateSummary?: unknown })
    | undefined
): {
  newJdGrading: Record<string, unknown>;
  totalMarks: number;
  idealCandidateSummary: unknown;
} => {
  const grading = jdGrading ?? {};
  const idealCandidateSummary = grading.idealCandidateSummary;
  grading.idealCandidateSummary = undefined;
  const newJdGrading = normalizeJdGrading(grading);
  let totalMarks = calculateTotalMarksFromGrading(newJdGrading);
  if (Number.isNaN(totalMarks)) {
    totalMarks = 0;
  }
  return { newJdGrading, totalMarks, idealCandidateSummary };
};

export const buildJobDescriptionToSave = (options: {
  userHr: { organisationId: unknown };
  userId: unknown;
  jdData: IJdData;
  organizationProfileId: string | null;
  organizationProfileIndex: number;
  organizationProfileName: string | null;
  newJdGrading: Record<string, unknown>;
  totalMarks: number;
  idealCandidateSummary: unknown;
  screeningCriteriaData: IScreeningCriteriaData;
}): Record<string, unknown> => {
  const {
    userHr,
    userId,
    jdData,
    organizationProfileId,
    organizationProfileIndex,
    organizationProfileName,
    newJdGrading,
    totalMarks,
    idealCandidateSummary,
    screeningCriteriaData,
  } = options;

  return {
    organisationId: userHr.organisationId,
    organizationProfileId,
    organizationProfileIndex,
    organizationProfileName,
    added_by: userId,
    job_title: jdData.job_title,
    min_experience: jdData.experience_min || 0,
    max_experience: jdData.experience_max || 0,
    experience_param: jdData.expBasis,
    min_salary_range: jdData.salary_min,
    max_salary_range: jdData.salary_max,
    salary_param: jdData.salaryBasis,
    job_location: jdData.location?.join(","),
    job_type: normalizeJobTypes(jdData.job_type),
    job_description: jdData.jdHtml,
    job_descp_file: jdData.jdUrl,
    jdGrading: newJdGrading,
    total_marks: totalMarks,
    should_salary_visible: jdData.shouldSalaryVisible,
    idealCandidateSummary,
    criteriaQuestions: buildCriteriaQuestions(screeningCriteriaData),
  };
};

