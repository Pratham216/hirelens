import type { Job } from "bullmq";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import type { RateCVForContentOptions } from "../../types/controller-hirelens-onboarding-utils-cv-grading-helpers-rate-cv-for-content-options.type";
import type { GradingEngine } from "../../types/grading-engine.type";
import type { CVGradingLike } from "../../types/openai-services-cv-grading-like.type";

export interface CVGradingJobData {
  taskId: string;
  job_id: string;
  userId?: string;
  isBulkUpload: boolean;
  isImport?: boolean;
  applicationIds?: string[];
  stage: unknown;
  sourcedFrom?: unknown;
  gradingEngine?: GradingEngine;
  body: {
    contentArray?: unknown;
    fileUrl?: unknown;
  };
}

export interface JobProcessingParams {
  job: Job<CVGradingJobData>;
  jobApplications: JobAppDoc[];
  contentArray: Record<string, unknown>[];
  fileUrl: unknown[];
  jdGrading: unknown;
  jobData: {
    _id: { toString(): string };
    jdGrading: unknown;
    total_marks: number;
  };
  mockReq: RateCVForContentOptions["req"];
  taskId: string;
  isImport: boolean | undefined;
  technical_skill_array: string[][];
  typedResponses: CVGradingLike[];
  screeningScoreArray: number[];
}
