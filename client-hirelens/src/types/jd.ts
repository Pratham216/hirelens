export type ExperienceUnit = "Years" | "Months";

import type { z } from "zod";
import type { createJdFormSchema } from "@/schemas/skill-based-jd-create-jd-create-jd-form-schema";

export type JDFormData = z.input<typeof createJdFormSchema>;

export interface JDGenerationInput {
  org_id?: string;
  user_id?: string;
  company: {
    name: string;
    industry?: string;
  };
  role: {
    title: string;
    department?: string;
    employment_type?: "full_time" | "part_time" | "internship" | "";
    level?: "entry" | "mid" | "senior" | "lead" | "executive";
    experience: {
      min: number;
      max: number;
      unit: "years" | "months";
    };
    locations: string[];
    work_model?: "onsite" | "hybrid" | "remote" | "";
  };
  salary: {
    disclosed: boolean;
    min?: number | null;
    max?: number | null;
    currency?: string;
    period?: "year" | "month" | "hour";
  };
  skills: {
    must_have: string[];
    important: string[];
    good_to_have: string[];
  };
  additional_context: {
    about_company?: string;
    role_mission?: string;
    role_outcomes?: string;
    perks_benefits?: string;
  };
  language?: string;
}

export interface ProcessedCriteriaData {
  experience: Array<{
    question: string;
    importance: string;
    shortFormOfSkill: string;
  }>;
  education: Array<{
    question: string;
    importance: string;
    shortFormOfSkill: string;
  }>;
  technical: Array<{
    question: string;
    importance: string;
    shortFormOfSkill: string;
  }>;
  softskill: Array<{
    question: string;
    importance: string;
    shortFormOfSkill: string;
  }>;
  jobDescriptionHTML: string;
  jobTitle: string;
}

export interface ProcessedJDUploadData {
  jobTitle: string;
  minExperience: string;
  maxExperience: string;
  experience: string;
  minSalary: string;
  maxSalary: string;
  salary: string;
  selectedTypes: string[];
  selectedLocations: string[];
  uploadedFile: File | null;
  content: import("@/types/jd-upload").JDAnalysisData | null;
  jdHtml: string;
  jdUrl: string;
  shouldSalaryVisible: boolean;
  structuredJDData?: JDGenerationOutput;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface JDGenerationOutput {
  job_overview: {
    company_name: string;
    role_title: string;
    locations: string[];
    work_model: string;
    employment_type: string;
    experience: {
      min: number | null;
      max: number | null;
      unit: string;
    };
    salary: {
      disclosed: boolean;
      min: number | null;
      max: number | null;
      currency: string;
      period: string;
      display_text: string;
    };
  };
  role_summary: {
    summary: string;
  };
  success_criteria: {
    outcomes_6_to_12_months: Array<{
      text: string;
      metric_hint?: string;
    }>;
  };
  responsibilities: Array<{
    text: string;
  }>;
  qualifications: {
    must_have: Array<{
      text: string;
    }>;
    important: Array<{
      text: string;
    }>;
    good_to_have: Array<{
      text: string;
    }>;
  };
  about_company: {
    blurb: string;
  };
  benefits_and_perks: {
    items: Array<{
      text: string;
    }>;
  };
}

export type WorkModel = "Onsite" | "Hybrid" | "Remote";

export type JobType =
  | "Full-time"
  | "Part-time"
  | "Internship"
  | "Onsite"
  | "Hybrid"
  | "Remote";

export type JDStatus = "Draft" | "Published";

export type SalaryUnit = "Per Year" | "Per Month";

export interface JD {
  id: string;
  title: string;
  experience: {
    min: number;
    max: number;
    unit: ExperienceUnit;
  };
  ctc: {
    min: number;
    max: number;
    unit: SalaryUnit;
    disclosed?: boolean;
  };
  location: string[];
  workModel?: WorkModel;
  jobType: JobType;
  skills: {
    mustHave: string[];
    important: string[];
    goodToHave: string[];
  };
  companyName?: string;
  companyDescription?: string;
  generatedJD: string;
  generatedJDOutput?: import("@/types/jd").JDGenerationOutput;
  status: JDStatus;
  createdAt: string;
  updatedAt: string;
  linkedJobId?: string;
  processedCriteriaData?: ProcessedCriteriaData;
  processedJDUploadData?: ProcessedJDUploadData;
}

export interface JdGradingItem {
  skill?: string;
  priority?: string;
  shortFormOfSkill?: string;
  rating?: number;
}

export type JobDetailsJdGrading =
  | {
      experience?: JdGradingItem[];
      education?: JdGradingItem[];
      technicalSkills?: JdGradingItem[];
      softSkills?: JdGradingItem[];
    }
  | null
  | undefined;
