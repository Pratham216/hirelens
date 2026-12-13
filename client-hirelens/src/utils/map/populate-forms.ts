import type { JobDetailData } from "@/types/dashboard";
import type { JDFormState } from "@/types/jd-upload";
import { getExperienceOrEmpty } from "@/utils/map/experience";

export function buildJdFormState(
  jobDetail: JobDetailData,
  dummyFile: File
): JDFormState {
  const jobLocation = jobDetail.jobData.job_location;
  return {
    jobTitle: jobDetail.jobData.job_title || "",
    minExperience: jobDetail.jobData.min_experience || "",
    maxExperience: getExperienceOrEmpty(jobDetail.jobData.max_experience),
    experience: jobDetail.jobData.experience_param || "Years",
    minSalary: jobDetail.jobData.min_salary_range || "",
    maxSalary: jobDetail.jobData.max_salary_range || "",
    salary: jobDetail.jobData.salary_param || "Per Year",
    shouldSalaryVisible: jobDetail.jobData.should_salary_visible ?? true,
    selectedTypes: jobDetail.jobData.job_type || [],
    selectedLocations: jobLocation
      ? jobLocation.split(",").map((loc) => loc.trim())
      : [],
    uploadedFile: dummyFile,
    content: null,
    jdHtml: jobDetail.jobData.job_description || "",
    jdUrl: "preview-job-url",
  };
}

