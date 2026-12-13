import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading-helpers-job-app-doc.type";
import type { RateCVForContentOptions } from "../../types/controller-hirelens-onboarding-utils-cv-grading-helpers-rate-cv-for-content-options.type";
import type { GradingEngine } from "../../types/grading-engine.type";
import type { CVGradingLike } from "../../types/openai-services-cv-grading-like.type";
import { rateCVForContent } from "./cv-grading-helpers";
import { extractUniqueSkills } from "./extract-unique-skills.util";

export interface GradeOneCandidateInput {
  content: Record<string, unknown>;
  index: number;
  jdGrading: unknown;
  jobApplications: JobAppDoc[];
  req: RateCVForContentOptions["req"];
  isBulkUpload: boolean;
  gradingEngine?: GradingEngine;
  signal?: AbortSignal;
}

export interface GradeOneCandidateResult {
  technicalSkill: string[];
  response: CVGradingLike;
  durationMs: number;
}

export async function gradeOneCandidate(
  input: GradeOneCandidateInput
): Promise<GradeOneCandidateResult> {
  const technicalSkill = extractUniqueSkills(input.content);
  const startEpoch = Date.now();
  const response = await rateCVForContent({
    content: input.content,
    index: input.index,
    jdGrading: input.jdGrading,
    isBulkUpload: input.isBulkUpload,
    jobApplications: input.jobApplications,
    req: input.req,
    currentTimeEpoch: Date.now(),
    gradingEngine: input.gradingEngine,
    signal: input.signal,
  });
  const durationMs = Date.now() - startEpoch;
  (
    response as CVGradingLike & { gradingDurationMs?: number }
  ).gradingDurationMs = durationMs;
  return { technicalSkill, response, durationMs };
}
