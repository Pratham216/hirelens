import type { JobAppDoc } from "./controller-hirelens-onboarding-utils-cv-grading-helpers-job-app-doc.type";
import type { AuthenticatedUser } from "./express";
import type { GradingEngine } from "./grading-engine.type";

export interface RateCVForContentOptions {
  content: Record<string, unknown>;
  index: number;
  jdGrading: unknown;
  isBulkUpload: boolean;
  jobApplications: JobAppDoc[];
  req: {
    params: { job_id?: string | string[] };
    user?: AuthenticatedUser;
  };
  currentTimeEpoch: number;
  gradingEngine?: GradingEngine;
  signal?: AbortSignal;
}
