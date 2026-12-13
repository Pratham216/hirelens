import type { AllFilters } from "@/types/candidate";

export interface JobDescription {
  _id?: string;
  job_code?: string;
  job_title: string;
  job_location: string;
  job_type: string[];
  job_description: string;
  min_experience?: string;
  max_experience?: string;
  experience_param?: string;
  min_salary_range?: string;
  max_salary_range?: string;
  salary_param?: string;
  should_salary_visible?: boolean;
  idealCandidateSummary?: string;
  criteriaQuestions?: {
    experience: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
    education: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
    technical: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
    softskill: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
  };
  jdGrading?: {
    experience?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: "Very Important" | "Important" | "Good to Have";
      rating?: number;
    }>;
    technicalSkills?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: "Very Important" | "Important" | "Good to Have";
      rating?: number;
    }>;
    education?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: "Very Important" | "Important" | "Good to Have";
      rating?: number;
    }>;
    softSkills?: Array<{
      skill: string;
      shortFormOfSkill?: string;
      priority: "Very Important" | "Important" | "Good to Have";
      rating?: number;
    }>;
  };
  screeningQuestions?: {
    preDefined: string[];
    custom: Array<{
      question: string;
      type: string;
      options: string[];
      required?: boolean;
    }>;
    skillWeightages?: {
      communicationSkills: number;
      problemSolvingApproach: number;
      domainKnowledge: number;
      professionalBehavior: number;
    };
    languagePreference?: "only_english" | "only_hindi" | "both_hindi_english";
  };
  aiInterviewEnabled?: boolean;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  organizationProfileIndex?: number;
  organizationProfileName?: string | null;
}

export interface JobDetailData {
  organizationProfileIndex?: number;
  organizationProfileId?: string | null;
  organizationProfileName?: string | null;
  jobData: {
    job_title: string;
    job_location: string;
    job_type: string[];
    job_description: string;
    salary_param?: string;
    min_experience?: string;
    max_experience?: string;
    experience_param?: string;
    min_salary_range?: string;
    max_salary_range?: string;
    should_salary_visible?: boolean;
  };
  screeningCriteriaData: {
    technical: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
    softskill: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
    education: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
    experience: Array<{
      question: string;
      importance: string;
      shortFormOfSkill?: string;
    }>;
    idealCandidateSummary?: string;
  };
  jdGrading?: JobDescription["jdGrading"];
  screeningData: {
    preDefined?: string[];
    custom?: Array<{
      question: string;
      type: string;
      options: string[];
      required?: boolean;
    }>;
    skillWeightages?: {
      communicationSkills: number;
      problemSolvingApproach: number;
      domainKnowledge: number;
      professionalBehavior: number;
    };
    languagePreference?: "only_english" | "only_hindi" | "both_hindi_english";
    aiInterviewEnabled?: boolean;
  };
}

interface JobsTableRow {
  id: number | string;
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

interface JobsTableHeader {
  id: string;
  label: string;
  numeric?: boolean;
  rightPadding?: boolean;
  disablePadding?: boolean;
}

interface JobsTableHiringStage {
  stage: string;
  [key: string]: unknown;
}

export type TableRow = JobsTableRow;
export type TableHeader = JobsTableHeader;
export type HiringStage = JobsTableHiringStage;

interface RecentJob {
  job_title: string;
  job_location: string;
  status: string;
  candidates: number;
  createdAt: string;
  _id: string;
  job_code?: string;
  max_salary_range?: string;
  min_salary_range?: string;
  salary_param?: string;
  aiInterviewEnabled?: boolean;
}

export interface DashboardData {
  jobCount: number;
  jobCountLast7Days: number;
  activeJobs: number;
  mostRecentJob: RecentJob | null;
  recentJobs?: RecentJob[];
  talentPoolCount: number;
  shortlistedCount: number;
  offersMadeCount: number;
  activeJobCountLast7Days: number;
  talentPoolLast7Days: number;
  shortlistedLast7Days: number;
  offersMadeLast7Days: number;
}

export interface DashboardApiResponse {
  data: DashboardData;
}

export interface JobPreviewModal {
  isVisible: boolean;
  jobId: string | null;
}

export interface StageCandidate {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  linkedin: string;
  resume: string;
  jobId: string;
  jobTitle: string;
  jobLocation?: string;
  jobCreatedAt?: string;
  organizationProfileName?: string;
  stage: string;
  stageHistory: string[];
  rejectReason: string[];
}

export interface StageCandidatesResponse {
  candidates: StageCandidate[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalJobs: number;
    hasMore: boolean;
    limit: number;
  };
  companyCounts?: Record<string, number>;
  locationCounts?: Record<string, number>;
  stageCounts?: Record<string, number>;
}

export interface ExportCandidatesCsvBody {
  stage?: string;
  filters?: AllFilters;
  ids?: string[];
}
