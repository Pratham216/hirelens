import type { SkillItem } from "@hirelens/contracts/rest-onboarding";
import type { UseFieldArrayReturn } from "react-hook-form";
import type { CriteriaFormData } from "@/schemas/screening-criteria-criteria-form-schema";
import { getValidPriority } from "@/schemas/screening-criteria-criteria-form-schema";
import { mergeWithOriginalData } from "@/utils/map/grading-merge";

interface ApiSkillItem {
  skill: string;
  priority: string;
  rating: number;
  shortFormOfSkill?: string;
}

const STRIP_LEADING_DASH_RE = /^[-–—*•]\s+/;

const stripLeadingDash = (value: string): string =>
  value.replace(STRIP_LEADING_DASH_RE, "").trimStart();

const mapSkillToJdGrading = (item: SkillItem) => ({
  skill: stripLeadingDash(item.question),
  priority: getValidPriority(item.importance),
  rating: 0,
  shortFormOfSkill: stripLeadingDash(item.shortFormOfSkill || ""),
});

export const buildMergedJdGrading = (
  apiResponse: {
    experience: ApiSkillItem[];
    technicalSkills: ApiSkillItem[];
    education: ApiSkillItem[];
    softSkills: ApiSkillItem[];
    idealCandidateSummary?: string;
  },
  data: {
    experience: SkillItem[];
    technicalSkills: SkillItem[];
    education: SkillItem[];
    softSkills: SkillItem[];
  }
) => ({
  experience: mergeWithOriginalData(apiResponse.experience, data.experience),
  technicalSkills: mergeWithOriginalData(
    apiResponse.technicalSkills,
    data.technicalSkills
  ),
  education: mergeWithOriginalData(apiResponse.education, data.education),
  softSkills: mergeWithOriginalData(apiResponse.softSkills, data.softSkills),
  idealCandidateSummary: apiResponse.idealCandidateSummary || "",
});

export const buildJdGradingFromForm = (data: {
  experience: SkillItem[];
  technicalSkills: SkillItem[];
  education: SkillItem[];
  softSkills: SkillItem[];
}) => ({
  experience: data.experience.map(mapSkillToJdGrading),
  technicalSkills: data.technicalSkills.map(mapSkillToJdGrading),
  education: data.education.map(mapSkillToJdGrading),
  softSkills: data.softSkills.map(mapSkillToJdGrading),
  idealCandidateSummary: "",
});

interface SkillSectionConfig {
  title: string;
  namePrefix: string;
  fieldArrayName: keyof CriteriaFormData;
  fields: UseFieldArrayReturn<CriteriaFormData>;
}

export const buildSkillSections = (fieldArrays: {
  experience: UseFieldArrayReturn<CriteriaFormData>;
  education: UseFieldArrayReturn<CriteriaFormData>;
  technical: UseFieldArrayReturn<CriteriaFormData>;
  softSkills: UseFieldArrayReturn<CriteriaFormData>;
}): SkillSectionConfig[] => [
  {
    title: "Experience",
    namePrefix: "exp",
    fieldArrayName: "experience",
    fields: fieldArrays.experience,
  },
  {
    title: "Education",
    namePrefix: "edu",
    fieldArrayName: "education",
    fields: fieldArrays.education,
  },
  {
    title: "Technical Skills",
    namePrefix: "tech",
    fieldArrayName: "technicalSkills",
    fields: fieldArrays.technical,
  },
  {
    title: "Soft Skills",
    namePrefix: "soft",
    fieldArrayName: "softSkills",
    fields: fieldArrays.softSkills,
  },
];
