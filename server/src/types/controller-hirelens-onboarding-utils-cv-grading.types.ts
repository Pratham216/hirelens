import type { CVGradingLike } from "./openai-services-cv-grading-like.type";

interface CVGradingProfileDetails {
  name?: string;
  email?: string;
  contact?: string;
  dateOfBirth?: string;
  current_designation?: string;
  current_employer?: string;
  technical_skill?: string[];
}

export interface GradingItem {
  priority: string;
  criteria: string;
}

export interface CVGradingResponseData {
  profile_details: CVGradingProfileDetails;
  experience: GradingItem[];
  technicalSkills: GradingItem[];
  education: GradingItem[];
  softSkills: GradingItem[];
  marks?: number;
}

export type GradingCriteriaType = Record<string, Record<string, number>>;

export interface JobAppDoc {
  _id: { toString(): string };
  save(): Promise<unknown>;
  screeningScore?: number;
  currentDesignation?: string | null;
  currentEmployer?: string | null;
  technicalSkill?: string[];
  cvGrading?: Record<string, unknown> | null;
  resumeParsedData?: Record<string, unknown>;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  resume?: string | null;
  stage?: string | null;
  yearsOfExperience?: number | null;
  monthsOfExperience?: number | null;
  phoneNumber?: string | null;
  linkedin?: string | null;
  experienceMonths?: number | null;
  screeningQuestions?: Array<{ question?: unknown; answer?: unknown }> | null;
  dateOfBirth?: string | null;
  jobId?: string | object;
}

export interface ProcessSingleApplicationOptions {
  req: { user?: { _id: unknown } };
  job_id: string;
  fileUrl: unknown[];
  typedResponses: CVGradingLike[];
  jobData: { total_marks: number };
  contentArray: Record<string, unknown>[];
}

export interface QueueBackgroundJobOptions {
  application: JobAppDoc;
  index: number;
  response: CVGradingLike;
  technicalSkillArray: string[][];
  contentArray: Record<string, unknown>[];
  fileUrl: unknown[];
  jdGrading: unknown;
  isBulkUpload: boolean;
  req: { user?: { _id: unknown } };
}

export interface ProcessApplicationInBatchOptions {
  application: JobAppDoc;
  index: number;
  typedResponses: CVGradingLike[];
  technicalSkillArray: string[][];
  contentArray: Record<string, unknown>[];
  fileUrl: unknown[];
  jobData: { total_marks: number };
  jdGrading: unknown;
  isBulkUpload: boolean;
  req: { user?: { _id: unknown } };
  screeningScoreArray: number[];
  gradingDurationMs?: number;
}
