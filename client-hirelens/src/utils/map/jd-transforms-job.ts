import type { JobDetailData } from "@/types/dashboard";
import type { JobDetails } from "@/types/job";
import { normalizeJobTypeToken } from "@/utils/format/jd-format";
import { resolveJobLocation } from "@/utils/format/location";
import {
  mapGradingBucket,
  mapJdGrading,
} from "@/utils/map/jd-transforms-grading";
import {
  extractJdGrading,
  getJobDescription,
  getJobTitle,
  getMinExperienceOrZero,
  getMinSalaryOrZero,
  getStringOrEmpty,
} from "@/utils/validate/fields";
export type JobDetailsHydrationMode = "duplicate" | "preview";
export interface MapJobDetailsOptions {
  mode?: JobDetailsHydrationMode;
}
export function mapJobDetailsToJobDetailData(
  jobDetails: JobDetails,
  options: MapJobDetailsOptions = {}
): JobDetailData {
  const mode = options.mode ?? "duplicate";
  const jobTitle = getJobTitle(jobDetails);
  const jobDescription = getJobDescription(jobDetails);
  const jobLocation = resolveJobLocation(jobDetails);
  const jdGrading = extractJdGrading(jobDetails);

  const nestedJobData = jobDetails.jobData as
    | Record<string, unknown>
    | undefined;

  return {
    organizationProfileId:
      typeof jobDetails.organizationProfileId === "string"
        ? jobDetails.organizationProfileId
        : null,
    organizationProfileIndex:
      typeof jobDetails.organizationProfileIndex === "number"
        ? jobDetails.organizationProfileIndex
        : undefined,
    organizationProfileName:
      (jobDetails.organizationProfileName as string | null | undefined) ?? null,
    jobData: {
      job_title: jobTitle,
      job_location: jobLocation,
      job_type: normalizeJobDetailJobType(jobDetails, nestedJobData),
      job_description: jobDescription,
      ...mapJobDetailCompensation(jobDetails, nestedJobData, mode),
    },
    screeningCriteriaData: mapJobDetailCriteria(jobDetails, jdGrading),
    jdGrading: jdGrading ? mapJdGrading(jdGrading) : undefined,
    screeningData: mapJobDetailScreening(jobDetails, mode),
  };
}
function normalizeJobDetailJobType(
  jobDetails: JobDetails,
  nestedJobData: Record<string, unknown> | undefined
): string[] {
  const jobTypeRaw =
    jobDetails.job_type ?? nestedJobData?.job_type ?? jobDetails.jobType;
  let jobType: string[] = [];
  if (Array.isArray(jobTypeRaw)) {
    jobType = jobTypeRaw.filter(
      (entry): entry is string => typeof entry === "string"
    );
  } else if (typeof jobTypeRaw === "string" && jobTypeRaw.trim() !== "") {
    jobType = [jobTypeRaw];
  }
  const normalized = jobType.map((entry) => normalizeJobTypeToken(entry));
  return Array.from(new Set(normalized.filter((entry) => entry.trim() !== "")));
}
function mapJobDetailCompensation(
  jobDetails: JobDetails,
  nestedJobData: Record<string, unknown> | undefined,
  mode: JobDetailsHydrationMode
) {
  const minExperience =
    mode === "duplicate"
      ? getMinExperienceOrZero(
          jobDetails.min_experience ?? nestedJobData?.min_experience
        )
      : getStringOrEmpty(
          jobDetails.min_experience ?? nestedJobData?.min_experience
        );

  const minSalary =
    mode === "duplicate"
      ? getMinSalaryOrZero(
          jobDetails.min_salary_range ?? nestedJobData?.min_salary_range
        )
      : getStringOrEmpty(
          jobDetails.min_salary_range ?? nestedJobData?.min_salary_range
        );

  return {
    salary_param:
      getStringOrEmpty(
        jobDetails.salary_param ?? nestedJobData?.salary_param
      ) || "Per Year",
    min_experience: minExperience,
    max_experience: getStringOrEmpty(
      jobDetails.max_experience ?? nestedJobData?.max_experience
    ),
    experience_param:
      getStringOrEmpty(
        jobDetails.experience_param ?? nestedJobData?.experience_param
      ) || "Years",
    min_salary_range: minSalary,
    max_salary_range: getStringOrEmpty(
      jobDetails.max_salary_range ?? nestedJobData?.max_salary_range
    ),
    should_salary_visible:
      typeof jobDetails.should_salary_visible === "boolean"
        ? jobDetails.should_salary_visible
        : true,
  };
}
function mapJobDetailCriteria(
  jobDetails: JobDetails,
  jdGrading: ReturnType<typeof extractJdGrading>
) {
  const existingCriteria = jobDetails.screeningCriteriaData as
    | JobDetailData["screeningCriteriaData"]
    | undefined;

  const hasSavedCriteria = Boolean(
    existingCriteria &&
      [
        existingCriteria.experience,
        existingCriteria.education,
        existingCriteria.technical,
        existingCriteria.softskill,
      ].some((items) => (items?.length ?? 0) > 0)
  );
  if (existingCriteria && hasSavedCriteria) {
    return existingCriteria;
  }
  // No saved criteria (or only empty lists): rebuild them from jdGrading.
  return {
    experience: mapGradingBucket(jdGrading?.experience),
    education: mapGradingBucket(jdGrading?.education),
    technical: mapGradingBucket(jdGrading?.technicalSkills),
    softskill: mapGradingBucket(jdGrading?.softSkills),
    idealCandidateSummary:
      existingCriteria?.idealCandidateSummary ||
      getStringOrEmpty(jobDetails.idealCandidateSummary),
  };
}
function mapJobDetailScreening(
  jobDetails: JobDetails,
  mode: JobDetailsHydrationMode
) {
  const screeningQuestions = jobDetails.screeningQuestions;
  const screeningData = jobDetails.screeningData;
  const screeningSource = screeningQuestions ?? screeningData;

  return {
    preDefined: screeningSource?.preDefined || [],
    custom: (screeningSource?.custom || []).map((q) => ({
      question: q.question || "",
      type: q.type || "short_answer",
      options: q.options || [],
      required:
        mode === "duplicate"
          ? false
          : ((q as { required?: boolean }).required ?? true),
    })),
    aiInterviewEnabled:
      screeningQuestions?.aiInterviewEnabled ??
      screeningData?.aiInterviewEnabled ??
      (jobDetails as { aiInterviewEnabled?: boolean }).aiInterviewEnabled ??
      true,
    skillWeightages: screeningQuestions?.skillWeightages,
    languagePreference: screeningQuestions?.languagePreference,
  };
}
