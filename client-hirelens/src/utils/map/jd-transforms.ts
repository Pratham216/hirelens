import type { SkillItem } from "@hirelens/contracts/rest-onboarding";
import { jobTypes } from "@/constants/job-types";
import type { JDFormData as UploadJDFormData } from "@/schemas/jd-upload-jd-form-schema";
import type { ApiResponse, ApiSkillItem } from "@/types/jd-upload";
import type { CriteriaState } from "@/types/job";
import { normalizeJobTypeToken } from "@/utils/format/jd-format";
import { formatSalaryWithRupeeAndCommas } from "@/utils/format/salary";

const CANONICAL_JOB_TYPES = new Set<string>(jobTypes);

export function normalizeSelectedJobTypes(
  jobTypesFromApi: string[] | undefined
): string[] {
  if (!jobTypesFromApi?.length) {
    return [];
  }
  const selected: string[] = [];
  for (const entry of jobTypesFromApi) {
    const canonical = normalizeJobTypeToken(entry);
    if (CANONICAL_JOB_TYPES.has(canonical) && !selected.includes(canonical)) {
      selected.push(canonical);
    }
  }
  return selected;
}
const convertToSkillItems = (items: ApiSkillItem[]): SkillItem[] =>
  items.map((item) => ({
    question: item.skill,
    importance: item.priority,
    shortFormOfSkill: item.shortFormOfSkill || "",
  }));
export const updateCriteriaStateFromResponse = (
  response: ApiResponse,
  setCriteriaState: (state: CriteriaState) => void
): void => {
  setCriteriaState({
    experience: convertToSkillItems(response.experience),
    education: convertToSkillItems(response.education),
    technical: convertToSkillItems(response.technicalSkills),
    softskill: convertToSkillItems(response.softSkills),
    preview: response.jobDescriptionHTML || "",
    jobTitle: response.jobTitle || "",
    jobDescriptionHTML: response.jobDescriptionHTML || "",
  });
};
export const populateFieldsFromResponse = (
  resp: ApiResponse
): Partial<UploadJDFormData> => {
  return {
    jobTitle: resp.jobTitle || "",
    minExperience: resp.minExperience || "",
    maxExperience: resp.maxExperience || "",
    experience: resp.experiencePeriod || "Years",
    minSalary: resp.minSalary
      ? formatSalaryWithRupeeAndCommas(resp.minSalary)
      : "",
    maxSalary: resp.maxSalary
      ? formatSalaryWithRupeeAndCommas(resp.maxSalary)
      : "",
    salary: resp.salaryPeriod || "Per Year",
    selectedLocations: resp.locations || [],
    selectedTypes: normalizeSelectedJobTypes(resp.jobTypes),
  };
};
