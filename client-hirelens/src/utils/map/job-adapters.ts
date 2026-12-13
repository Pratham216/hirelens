import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import { captureError } from "@/services/analytics";
import type { CandidateData } from "@/types/candidate-profile";
import type { JobDescription, JobDetailData } from "@/types/dashboard";

export function normalizeJobDetailData(
  data: JobDetailData | JobDescription
): JobDetailData {
  if (
    "jobData" in data &&
    "screeningCriteriaData" in data &&
    "screeningData" in data
  ) {
    return data as JobDetailData;
  }

  const unified = data as JobDescription;
  return {
    jobData: {
      job_title: unified.job_title || "",
      job_location: unified.job_location || "",
      job_type: unified.job_type || [],
      job_description: unified.job_description || "",
      salary_param: unified.salary_param,
      min_experience: unified.min_experience,
      max_experience: unified.max_experience,
      experience_param: unified.experience_param,
      min_salary_range: unified.min_salary_range,
      max_salary_range: unified.max_salary_range,
      should_salary_visible: unified.should_salary_visible,
    },
    screeningCriteriaData: {
      technical: unified.criteriaQuestions?.technical || [],
      softskill: unified.criteriaQuestions?.softskill || [],
      education: unified.criteriaQuestions?.education || [],
      experience: unified.criteriaQuestions?.experience || [],
      idealCandidateSummary: unified.idealCandidateSummary,
    },
    jdGrading: unified.jdGrading,
    screeningData: {
      preDefined: unified.screeningQuestions?.preDefined || [],
      custom: unified.screeningQuestions?.custom || [],
      aiInterviewEnabled: unified.aiInterviewEnabled,
      skillWeightages: unified.screeningQuestions?.skillWeightages,
      languagePreference: unified.screeningQuestions?.languagePreference,
    },
  };
}
export function getStageDotClass(stage: string | undefined): string {
  switch (stage) {
    case HIRING_STAGES.HIRED:
    case HIRING_STAGES.JOINED:
      return "bg-success-500";
    case HIRING_STAGES.QUIT:
    case HIRING_STAGES.REJECTED:
      return "bg-danger-500";
    case HIRING_STAGES.SHORTLISTED:
      return "bg-brand-500";
    default:
      return "bg-warning-500";
  }
}
export function safeDownload(handleDownloadReport: () => Promise<void>): void {
  handleDownloadReport().catch((error: unknown) => {
    captureError(error, { message: "Failed to handle download:" });
  });
}
export function resolveInternshipDuration(candidateData: CandidateData): {
  years: number;
  months: number;
} {
  const internshipExp =
    candidateData?.resumeParsedData?.resume?.About?.TotalInternshipExperience;
  return {
    years: internshipExp?.years || 0,
    months: internshipExp?.month || 0,
  };
}

export function resolveWorkExperienceDuration(candidateData: CandidateData): {
  years: number | string;
  months: number;
} {
  const workExp =
    candidateData?.resumeParsedData?.resume?.About?.TotalWorkExperience;
  return {
    years: candidateData?.yearsOfExperience ?? workExp?.years ?? 0,
    months: candidateData?.monthsOfExperience ?? workExp?.month ?? 0,
  };
}
export function resolveHeaderOrganizationName(
  jobDetails: { organizationProfileName?: string } | null,
  user: { organization?: string; name?: string } | null | undefined
): string | undefined {
  return (
    jobDetails?.organizationProfileName || user?.organization || user?.name
  );
}
export function resolveCompanyNames(
  profileData:
    | {
        organization_name?: string;
        organizationProfiles?: Array<{ organization_name?: string }>;
      }
    | undefined
    | null,
  fallbackOrganization?: string
): string[] {
  if (
    !profileData?.organizationProfiles ||
    profileData.organizationProfiles.length === 0
  ) {
    return [profileData?.organization_name || fallbackOrganization || "XIFY"];
  }
  return profileData.organizationProfiles
    .map((p) => p.organization_name || "")
    .filter(Boolean);
}
