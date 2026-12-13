export interface ApiSkillItem {
  skill: string;
  priority: "Very Important" | "Important" | "Good to Have";
  shortFormOfSkill?: string;
}

export interface ApiResponse {
  experience: ApiSkillItem[];
  education: ApiSkillItem[];
  technicalSkills: ApiSkillItem[];
  softSkills: ApiSkillItem[];
  jobDescriptionHTML?: string;
  jobTitle?: string;
  minExperience?: string | null;
  maxExperience?: string | null;
  experiencePeriod?: string | null;
  minSalary?: string | null;
  maxSalary?: string | null;
  salaryPeriod?: string | null;
  locations?: string[];
  jobTypes?: string[];
}

export interface JDAnalysisData {
  aiResponse?: {
    response: ApiResponse;
  };
  uploadJDUrl: string;
}
export interface JDAnalysisResponse {
  data: JDAnalysisData;
}

export interface JDAnalysisParams {
  jdHtml?: string;
  jobTitle?: string;
  minExperience?: string;
  maxExperience?: string;
  experience?: string;
  minSalary?: string;
  maxSalary?: string;
  salary?: string;
  shouldSalaryVisible?: boolean;
  jobDescription?: string;
  file?: File;
}

export const DEFAULT_JD_FORM_STATE: JDFormState = {
  jobTitle: "",
  minExperience: "",
  maxExperience: "",
  experience: "Years",
  minSalary: "",
  maxSalary: "",
  salary: "Per Year",
  shouldSalaryVisible: true,
  selectedTypes: [],
  selectedLocations: [],
  uploadedFile: null,
  content: null,
  jdHtml: "",
  jdUrl: "",
};

export interface JDFormState {
  jobTitle: string;
  minExperience: string;
  maxExperience: string;
  experience: string;
  minSalary: string;
  maxSalary: string;
  salary: string;
  shouldSalaryVisible: boolean;
  selectedTypes: string[];
  selectedLocations: string[];
  uploadedFile: File | null;
  content: JDAnalysisData | null;
  jdHtml: string;
  jdUrl: string;
  structuredJDData?: unknown;
}
