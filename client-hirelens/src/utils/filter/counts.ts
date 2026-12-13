import {
  HIRING_STAGES,
  HIRING_STAGES_VIEW,
} from "@hirelens/contracts/hiring-stages";
import type { HiringStageCounts } from "@/types/candidate";

export function buildHiringStageCountsFromFacets(
  source: Array<{ _id?: string; count: number }> | undefined
): HiringStageCounts {
  const counts: HiringStageCounts = {};
  for (const stage of HIRING_STAGES_VIEW) {
    counts[stage] = 0;
  }

  if (!source) {
    return counts;
  }

  const rawCounts: Record<string, number> = {};
  for (const item of source) {
    const stage = item._id || HIRING_STAGES.SOURCED;
    rawCounts[stage] = (rawCounts[stage] || 0) + item.count;
  }

  const fold = (into: string, from: string[]) => {
    for (const stage of from) {
      if (stage !== into && rawCounts[stage]) {
        rawCounts[into] = (rawCounts[into] || 0) + rawCounts[stage];
        rawCounts[stage] = 0;
      }
    }
  };
  fold(HIRING_STAGES.REJECTED, [
    HIRING_STAGES.RESUME_REJECT,
    HIRING_STAGES.SCREENING_REJECT,
    "Call Reject",
    "Not Shortlisted",
  ]);
  fold(HIRING_STAGES.INTERVIEW, [
    HIRING_STAGES.INTERNAL_INTERVIEW_Q,
    HIRING_STAGES.CLIENT_INTERVIEW,
    "Interview Q",
  ]);

  for (const stage of HIRING_STAGES_VIEW) {
    counts[stage] = rawCounts[stage] || 0;
  }

  return counts;
}

function getStageCount(
  hasStageFilter: boolean,
  selectedStages: string[],
  hiringStageCounts: Record<string, number>,
  stageName: string
): number {
  const isRejectBucket =
    stageName === HIRING_STAGES.RESUME_REJECT ||
    stageName === HIRING_STAGES.CALL_REJECT ||
    stageName === HIRING_STAGES.REJECTED;

  if (hasStageFilter) {
    const selectedReject =
      selectedStages.includes(HIRING_STAGES.RESUME_REJECT) ||
      selectedStages.includes(HIRING_STAGES.CALL_REJECT) ||
      selectedStages.includes(HIRING_STAGES.REJECTED);
    if (isRejectBucket) {
      if (!selectedReject) {
        return 0;
      }
    } else if (!selectedStages.includes(stageName)) {
      return 0;
    }
  }

  if (isRejectBucket) {
    return (
      (hiringStageCounts[HIRING_STAGES.RESUME_REJECT] || 0) +
      (hiringStageCounts[HIRING_STAGES.CALL_REJECT] || 0) +
      (hiringStageCounts[HIRING_STAGES.REJECTED] || 0)
    );
  }

  return hiringStageCounts[stageName] || 0;
}

export function buildStageCountsForCurrentView(
  totalFilteredCount: number,
  hiringStageCounts: Record<string, number>,
  selectedStages: string[]
) {
  const selected = selectedStages || [];
  const hasStageFilter = selected.length > 0;

  return {
    all: totalFilteredCount,
    shortlisted: getStageCount(
      hasStageFilter,
      selected,
      hiringStageCounts,
      HIRING_STAGES.SHORTLISTED
    ),
    didNotPick: getStageCount(
      hasStageFilter,
      selected,
      hiringStageCounts,
      HIRING_STAGES.DID_NOT_PICK
    ),
    rejected: getStageCount(
      hasStageFilter,
      selected,
      hiringStageCounts,
      HIRING_STAGES.RESUME_REJECT
    ),
    quit: getStageCount(
      hasStageFilter,
      selected,
      hiringStageCounts,
      HIRING_STAGES.QUIT
    ),
  };
}

export function getDisplayedCandidateCount(params: {
  isClient: boolean;
  totalFilteredCount: number;
  clientKanbanCount: number;
}): number {
  if (params.isClient) {
    return params.clientKanbanCount;
  }
  return params.totalFilteredCount;
}
