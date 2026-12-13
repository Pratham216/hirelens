import type { JobPostingRequest } from "@hirelens/contracts/rest-onboarding";
import { buildJdGradingFromCriteriaState } from "@/services/job-posting-submission/build-jd-grading-from-criteria-state.util";
import type { JobPostingSubmissionData } from "@/types/job";
export function prepareJobPostingData(
  data: JobPostingSubmissionData
): JobPostingRequest {
  const transformedJdData = {
    job_title: data.jdState?.jobTitle,
    experience_min: data.jdState?.minExperience,
    experience_max: data.jdState?.maxExperience,
    expBasis: data.jdState?.experience,
    salary_min: data.jdState?.minSalary,
    salary_max: data.jdState?.maxSalary,
    salaryBasis: data.jdState?.salary,
    location: data.jdState?.selectedLocations || [],
    job_type: data.jdState?.selectedTypes || [],
    jdHtml: data.jdState?.jdHtml,
    jdUrl: data.jdState?.jdUrl,
    shouldSalaryVisible: data.jdState?.shouldSalaryVisible,
  };

  const jdGrading = buildJdGradingFromCriteriaState(
    data.jdGrading,
    data.criteriaState
  );

  return {
    jdData: transformedJdData,
    screeningCriteriaData: data.criteriaState,
    jdGrading,
    organizationProfileIndex: data.organizationProfileIndex ?? 0,
    ...(data.organizationProfileId
      ? { organizationProfileId: data.organizationProfileId }
      : {}),
  };
}
