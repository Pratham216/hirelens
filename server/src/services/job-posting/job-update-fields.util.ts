import type { JobDescriptionHydrated } from "@queries/job-description.queries";
import type { IScreeningCriteriaData } from "../../types/common-imodels-i-screening-criteria-data.type";
import type { IJdData } from "../../types/common-imodels-i-jd-upload-data.type";
import { normalizeJobTypes } from "../../utils/normalize-job-type.util";
import { buildCriteriaQuestions } from "./job-create-payload.service";

type JobDescriptionDoc = JobDescriptionHydrated;

export const updateJobCoreFields = (options: {
  existingJob: JobDescriptionDoc;
  jdDataPayload: IJdData;
  newJdGrading: Record<string, unknown>;
  totalMarks: number;
  idealCandidateSummary: string;
  screeningCriteriaDataPayload: IScreeningCriteriaData;
}): void => {
  const {
    existingJob,
    jdDataPayload,
    newJdGrading,
    totalMarks,
    idealCandidateSummary,
    screeningCriteriaDataPayload,
  } = options;

  existingJob.job_title = jdDataPayload.job_title;
  existingJob.min_experience = String(jdDataPayload.experience_min || 0);

  existingJob.max_experience = jdDataPayload.experience_max
    ? String(jdDataPayload.experience_max)
    : null;

  existingJob.experience_param = jdDataPayload.expBasis || null;

  existingJob.min_salary_range = jdDataPayload.salary_min || null;

  existingJob.max_salary_range = jdDataPayload.salary_max || null;

  existingJob.salary_param = jdDataPayload.salaryBasis || null;

  existingJob.job_location = jdDataPayload.location?.join(",") || null;
  existingJob.job_type = normalizeJobTypes(
    jdDataPayload.job_type
  ) as typeof existingJob.job_type;
  existingJob.job_description = jdDataPayload.jdHtml;
  existingJob.job_descp_file = jdDataPayload.jdUrl;
  existingJob.jdGrading = newJdGrading as typeof existingJob.jdGrading;
  existingJob.total_marks = totalMarks;
  existingJob.should_salary_visible = jdDataPayload.shouldSalaryVisible;
  existingJob.idealCandidateSummary = idealCandidateSummary;
  existingJob.criteriaQuestions = buildCriteriaQuestions(
    screeningCriteriaDataPayload
  ) as typeof existingJob.criteriaQuestions;
};

