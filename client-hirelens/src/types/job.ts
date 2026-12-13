import type { SkillItem } from "@hirelens/contracts/rest-onboarding";
import type {
  JDGenerationInput,
  JDGenerationOutput,
  ProcessedCriteriaData,
  ProcessedJDUploadData,
} from "@/types/jd";

export interface UploadCvResponse {
  success: boolean;
  cvContent?: unknown;
  fileUrl?: string;
  error?: string;
  retryCount?: number;
  isDuplicate?: boolean;
  [key: string]: unknown;
}

export interface UploadCvResponses {
  [fileName: string]: UploadCvResponse;
}

export interface UploadProgress {
  [fileName: string]: number;
}

export interface GradingProgressEntry {
  intervalId?: ReturnType<typeof setInterval> | number | null;
  progress?: number;
  max?: number;
  done?: boolean;
  [key: string]: unknown;
}

export interface GradingProgressMap {
  [fileName: string]: GradingProgressEntry;
}

interface JdGradingResponse {
  experience: {
    skill: string;
    priority: string;
    rating: number;
    shortFormOfSkill?: string;
  }[];
  technicalSkills: {
    skill: string;
    priority: string;
    rating: number;
    shortFormOfSkill?: string;
  }[];
  education: {
    skill: string;
    priority: string;
    rating: number;
    shortFormOfSkill?: string;
  }[];
  softSkills: {
    skill: string;
    priority: string;
    rating: number;
    shortFormOfSkill?: string;
  }[];
  idealCandidateSummary: string;
}

interface CriteriaResponseData {
  FirstPoint: string;
  SecondPoint: string;
  ThirdPoint: string;
  summary: string;
}

export interface ScreeningCriteriaResponse {
  data: {
    aiResponse?: {
      response: CriteriaResponseData;
    };
    jdGrading?: {
      response: JdGradingResponse;
    };
  };
}

export interface CriteriaState {
  experience: SkillItem[];
  education: SkillItem[];
  technical: SkillItem[];
  softskill: SkillItem[];
  preview: string;
  jobTitle: string;
  jobDescriptionHTML: string;
}

export interface JobDetails {
  _id: string;
  title: string;
  status: string;
  jobTitle?: string;
  job_title?: string;
  viewCount?: number;
  createdAt?: string;
  jobHeaderDateDisplay: string;
  organizationProfileName?: string;
  jobLocation?: string;
  job_location?: string;
  salaryParam?: string;
  experienceParam?: string;
  experience_param?: string;
  screeningData?: {
    aiInterviewEnabled?: boolean;
    preDefined?: string[];
    custom?: { question: string; type: string; options: string[] }[];
  };
  screeningQuestions?: {
    custom: { question: string; type: string; options: string[] }[];
    preDefined: string[];
    skillWeightages?: {
      communicationSkills: number;
      problemSolvingApproach: number;
      domainKnowledge: number;
      professionalBehavior: number;
    };
    languagePreference?: "only_english" | "only_hindi" | "both_hindi_english";
    aiInterviewEnabled?: boolean;
  };
  jobData?: {
    min_experience?: number | string;
    max_experience?: number | string;
    min_salary_range?: number | string;
    max_salary_range?: number | string;
    [key: string]: unknown;
  };
  transferredTo?: Array<{
    userId: string;
    email: string;
    name: string;
    count: number;
    transferredAt: string;
  }>;
  transferredBy?: {
    userId: string;
    email: string;
    name: string;
    transferredAt: string;
  };
  [key: string]: unknown;
}

export interface JobPostingSubmissionData {
  jdState: Record<string, unknown>;
  criteriaState: Record<string, unknown>;
  jdGrading: Record<string, unknown>;
  organizationProfileIndex?: number;
  organizationProfileId?: string | null;
}

export interface JobPostingSubmissionResult {
  success: boolean;
  link?: string;
  jobId?: string;
  error?: string;
}

export interface ResponsePoints {
  FirstPoint: string;
  SecondPoint: string;
  ThirdPoint: string;
  summary: string;
}

export interface JobData {
  _id: string;
  job_code: string;
  job_title: string;
  job_location: string;
  status: string;
  candidates: number;
  createdAt: string;
  updatedAt?: string;
  max_salary_range?: string;
  min_salary_range?: string;
  salary_param?: string;
  aiInterviewEnabled: boolean;

  min_experience?: string;
  max_experience?: string;
  experience_param?: string;
  job_type?: string[];
  job_description?: string;
  idealCandidateSummary?: string;
  should_salary_visible?: boolean;
  organizationProfileName?: string;
  profilePicture?: string | null;
  ctcDisplay: string;
  ctcAmountDisplay: string;
  ctcPeriodDisplay: string;
  salaryRangeDisplay: string;
  postedOnDisplay: string;
  postedOnDateDisplay: string;
  postedOnTimeDisplay: string;
  experienceDisplay: string;
  jobHeaderDateDisplay: string;
  salaryVisible: boolean;
  jdGrading?: {
    experience?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: string;
    }>;
    technicalSkills?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: string;
    }>;
    education?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: string;
    }>;
    softSkills?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: string;
    }>;
  };
  transferredTo?: Array<{
    userId: string;
    email: string;
    name: string;
    count: number;
    transferredAt: string;
  }>;
  transferredBy?: {
    userId: string;
    email: string;
    name: string;
    transferredAt: string;
  };
  draft?: {
    inputData?: JDGenerationInput;
    generatedJD?: JDGenerationOutput;
    plainTextJD?: string;
    tags?: string[];
    version?: number;
    processedCriteriaData?: ProcessedCriteriaData;
    processedJDUploadData?: ProcessedJDUploadData;
  } | null;
}

export interface JobsApiResponse {
  data: JobData[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalJobs: number;
    hasMore: boolean;
    limit: number;
  };
  counts: {
    jobType: Record<string, number>;
    location: Record<string, number>;
    aiInterview: Record<string, number>;
    company: Record<string, number>;
  };
  filterOptions: {
    locations: string[];
    companies: string[];
  };
}

export interface JobsTableQueryParams {
  page: number;
  limit?: number;
  search?: string;
  jobType?: string[];
  location?: string[];
  company?: string[];
  aiInterview?: string[];
  status?: string[];
  excludeDrafts?: boolean;
}

export interface JobTitleCellData {
  title: string;
  subtitle: string;
  status: string;
}

export interface MappedJob {
  id: string;
  JobId: string;
  Title: JobTitleCellData;
  JobPreview: string;
  Candidates: number;
  PostedBy: string;
  PostedOn: string;
  PostedOnDate: string;
  PostedOnTime: string;
  CTC: string;
  CtcAmount: string;
  CtcPeriod: string;
  Company: string;
  Location: string;
  CreatedAt: string;
  Experience: string;
  SalaryRange: string;
  Description: string;
  JobTypes: string;
  CompanyLogo: string;
  MustHaveSkills: string[];
  ImportantSkills: string[];
  Status: string;
  transferredTo?: Array<{
    userId: string;
    email: string;
    name: string;
    count: number;
    transferredAt: string;
  }>;
  transferredBy?: {
    userId: string;
    email: string;
    name: string;
    transferredAt: string;
  };
}

