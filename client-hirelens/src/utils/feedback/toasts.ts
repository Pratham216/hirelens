import type { Candidate } from "@/types/candidate";
import {
  type CandidateWithProcessing,
  isCandidateActivelyProcessing,
  isCandidateProcessingComplete,
  isCandidateRecent,
} from "@/utils/map/candidate-processing";

export function hasActiveBackgroundProcessing(
  candidates: Candidate[],
  hasJobDetails: boolean
): boolean {
  if (!(hasJobDetails && candidates.length > 0)) {
    return false;
  }
  const recentTimeThreshold = Date.now() - 30 * 60_000;
  return candidates.some((candidate) =>
    isCandidateActivelyProcessing(
      candidate as CandidateWithProcessing,
      recentTimeThreshold
    )
  );
}

export function isBackgroundGradingComplete(
  candidates: Candidate[],
  startedAt: number | null,
  isActive: boolean
): boolean {
  if (!(isActive && startedAt) || candidates.length === 0) {
    return false;
  }

  const recentTimeThreshold = Date.now() - 30 * 60_000;
  const bufferTime = startedAt - 60_000;
  const recentCandidates = candidates.filter((candidate) =>
    isCandidateRecent(
      candidate as CandidateWithProcessing,
      bufferTime,
      recentTimeThreshold
    )
  );

  if (recentCandidates.length === 0) {
    return false;
  }

  return recentCandidates.every((candidate) =>
    isCandidateProcessingComplete(candidate as CandidateWithProcessing)
  );
}

