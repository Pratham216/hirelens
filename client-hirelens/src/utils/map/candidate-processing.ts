import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import {
  doesScreeningAskForExperience,
  getExperienceFromResume,
} from "@/utils/map/experience-screening";
import { getExperienceFromScreening } from "@/utils/map/experience-screening-questions";
export function getCandidateExperience(
  candidate: Candidate,
  jobDetails: JobDetails | null
): { years: number; months: number } {
  if (
    candidate.yearsOfExperience != null ||
    candidate.monthsOfExperience != null
  ) {
    return {
      years: candidate.yearsOfExperience ?? 0,
      months: candidate.monthsOfExperience ?? 0,
    };
  }

  if (doesScreeningAskForExperience(candidate, jobDetails)) {
    const screeningExp = getExperienceFromScreening(candidate);
    if (screeningExp != null) {
      return screeningExp;
    }
  }

  const resumeExp = getExperienceFromResume(candidate);
  if (resumeExp != null && (resumeExp.years > 0 || resumeExp.months > 0)) {
    return resumeExp;
  }

  return { years: 0, months: 0 };
}
export function normalizeCvGradingProfileDetails(
  candidate: Candidate
): Record<string, unknown> {
  const cvGrading = candidate?.cvGrading;

  const typedCvGrading = cvGrading as
    | (typeof cvGrading & {
        profile_details?: unknown;
      })
    | null
    | undefined;

  return (candidate?.cvGrading?.profileDetails ||
    typedCvGrading?.profile_details ||
    {}) as Record<string, unknown>;
}
interface CvGradingWithProcessing {
  profile_details?: {
    summary?: unknown[];
  };
  backgroundProcessingCompleted?: boolean;
  backgroundProcessingFailed?: boolean;
  processingSummaryReady?: boolean;
}
export interface CandidateWithProcessing extends Omit<Candidate, "cvGrading"> {
  cvGrading?: CvGradingWithProcessing;
}
function hasReadyProcessingSummary(
  cvGrading: CvGradingWithProcessing
): boolean {
  if (cvGrading.processingSummaryReady === true) {
    return true;
  }

  const summary = cvGrading.profile_details?.summary;
  return (
    Array.isArray(summary) &&
    summary.length > 0 &&
    !summary[0]?.toString().includes("Initial CV analysis completed")
  );
}
export function isCandidateProcessingComplete(
  candidate: CandidateWithProcessing
): boolean {
  if (!candidate.cvGrading) {
    return false;
  }

  const cvGrading = candidate.cvGrading;

  if (cvGrading.backgroundProcessingFailed) {
    return true;
  }

  if (cvGrading.backgroundProcessingCompleted) {
    return true;
  }

  if (hasReadyProcessingSummary(cvGrading)) {
    return true;
  }

  return false;
}
export function isCandidateActivelyProcessing(
  candidate: CandidateWithProcessing,
  recentTimeThreshold: number
): boolean {
  if (!candidate.cvGrading) {
    return false;
  }

  const cvGrading = candidate.cvGrading;

  if (cvGrading.backgroundProcessingFailed) {
    return false;
  }

  if (cvGrading.backgroundProcessingCompleted) {
    return false;
  }

  if (hasReadyProcessingSummary(cvGrading)) {
    return false;
  }

  const createdTime = candidate.createdAt
    ? new Date(candidate.createdAt).getTime()
    : 0;
  const updatedTime = candidate.updatedAt
    ? new Date(candidate.updatedAt).getTime()
    : 0;

  return createdTime > recentTimeThreshold || updatedTime > recentTimeThreshold;
}
export function isCandidateRecent(
  candidate: CandidateWithProcessing,
  bufferTime: number,
  recentTimeThreshold: number
): boolean {
  const createdTime = candidate.createdAt
    ? new Date(candidate.createdAt).getTime()
    : 0;
  const updatedTime = candidate.updatedAt
    ? new Date(candidate.updatedAt).getTime()
    : 0;

  return (
    (createdTime >= bufferTime && createdTime >= recentTimeThreshold) ||
    (updatedTime >= bufferTime && updatedTime >= recentTimeThreshold)
  );
}
