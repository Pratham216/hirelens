import {
  canonicalizeHiringStage,
  HIRING_STAGES,
  LEGACY_HIRING_STAGES,
  QUIT_REASONS,
  REJECTION_REASONS,
  stripClientNotShortlistedMarker,
} from "@hirelens/contracts/hiring-stages";
import { HIRING_STAGES as MENU_STAGES } from "@/constants/stage-menu.constants";
import type { Candidate } from "@/types/candidate";

const STAGE_KEY_MAP_NORMAL: Record<string, string> = {
  [HIRING_STAGES.SOURCED]: "sourced",
  [HIRING_STAGES.SHORTLISTED]: "shortlisted",
  [HIRING_STAGES.INTERVIEW]: "interview",
  [HIRING_STAGES.INTERNAL_INTERVIEW_Q]: "interview",
  [HIRING_STAGES.CLIENT_INTERVIEW]: "interview",
  [HIRING_STAGES.REJECTED]: "rejected",
  [HIRING_STAGES.RESUME_REJECT]: "rejected",
  [HIRING_STAGES.SCREENING_REJECT]: "rejected",
  [LEGACY_HIRING_STAGES.CALL_REJECT]: "rejected",
  [HIRING_STAGES.DID_NOT_PICK]: "didNotPick",
  [HIRING_STAGES.HIRED]: "hired",
  [HIRING_STAGES.JOINED]: "joined",
};

const STAGE_KEY_MAP_RECENT: Record<string, string> = {
  [HIRING_STAGES.SOURCED]: "last7Sourced",
  [HIRING_STAGES.SHORTLISTED]: "last7Shortlisted",
  [HIRING_STAGES.INTERVIEW]: "last7Interview",
  [HIRING_STAGES.INTERNAL_INTERVIEW_Q]: "last7Interview",
  [HIRING_STAGES.CLIENT_INTERVIEW]: "last7Interview",
  [HIRING_STAGES.REJECTED]: "last7Rejected",
  [HIRING_STAGES.RESUME_REJECT]: "last7Rejected",
  [HIRING_STAGES.SCREENING_REJECT]: "last7Rejected",
  [LEGACY_HIRING_STAGES.CALL_REJECT]: "last7Rejected",
  [HIRING_STAGES.DID_NOT_PICK]: "last7DidNotPick",
  [HIRING_STAGES.HIRED]: "last7Hired",
  [HIRING_STAGES.JOINED]: "last7Joined",
};

export function countStageStats(candidates: Candidate[]) {
  const counts = {
    sourced: 0,
    shortlisted: 0,
    interview: 0,
    rejected: 0,
    didNotPick: 0,
    hired: 0,
    joined: 0,
  };
  for (const c of candidates) {
    const key = STAGE_KEY_MAP_NORMAL[c.stage];
    if (key) {
      counts[key as keyof typeof counts]++;
    }
  }
  return counts;
}

export function countRecentStageStats(
  candidates: Candidate[],
  sevenDaysAgo: Date
) {
  const counts = {
    last7Sourced: 0,
    last7Shortlisted: 0,
    last7Interview: 0,
    last7Rejected: 0,
    last7DidNotPick: 0,
    last7Hired: 0,
    last7Joined: 0,
  };
  for (const c of candidates) {
    const updatedAt = c.updatedAt ? new Date(c.updatedAt) : null;
    if (!(updatedAt && updatedAt >= sevenDaysAgo)) {
      continue;
    }
    const key = STAGE_KEY_MAP_RECENT[c.stage];
    if (key) {
      counts[key as keyof typeof counts]++;
    }
  }
  return counts;
}

export function extractStatsFromFacets(facets: Record<string, number>) {
  return {
    sourced: facets[HIRING_STAGES.SOURCED] || 0,
    shortlisted: facets[HIRING_STAGES.SHORTLISTED] || 0,
    interview:
      (facets[HIRING_STAGES.INTERVIEW] || 0) +
      (facets[HIRING_STAGES.INTERNAL_INTERVIEW_Q] || 0) +
      (facets[HIRING_STAGES.CLIENT_INTERVIEW] || 0),
    rejected:
      (facets[HIRING_STAGES.RESUME_REJECT] || 0) +
      (facets[HIRING_STAGES.SCREENING_REJECT] || 0) +
      (facets[LEGACY_HIRING_STAGES.CALL_REJECT] || 0) +
      (facets[HIRING_STAGES.REJECTED] || 0),
    didNotPick: facets[HIRING_STAGES.DID_NOT_PICK] || 0,
    hired: facets[HIRING_STAGES.HIRED] || 0,
    joined: facets[HIRING_STAGES.JOINED] || 0,
  };
}

export const isRejectOrQuitStage = (stage: string): boolean =>
  stage === HIRING_STAGES.REJECTED ||
  stage === HIRING_STAGES.RESUME_REJECT ||
  stage === HIRING_STAGES.SCREENING_REJECT ||
  stage === HIRING_STAGES.QUIT;

export function reasonsForCurrentStage(
  stageValue: string,
  existingReasons: string[]
): string[] {
  const stripped = stripClientNotShortlistedMarker(existingReasons);
  if (stageValue === HIRING_STAGES.QUIT) {
    return stripped.filter((r) =>
      (QUIT_REASONS as readonly string[]).includes(r)
    );
  }
  if (
    stageValue === HIRING_STAGES.REJECTED ||
    stageValue === HIRING_STAGES.RESUME_REJECT ||
    stageValue === HIRING_STAGES.SCREENING_REJECT
  ) {
    const known = stripped.filter((r) =>
      (REJECTION_REASONS as readonly string[]).includes(r)
    );
    return known.length > 0 ? known : stripped;
  }
  return [];
}

export function displayReasonsForStage(
  stageValue: string,
  existingReasons: string[]
): string[] {
  if (!isRejectOrQuitStage(stageValue)) {
    return [];
  }
  return stripClientNotShortlistedMarker(existingReasons);
}

export const normalizeStage = (
  stage: string | undefined,
  rejectReason?: string[] | null
): string => {
  const canonical = canonicalizeHiringStage(stage, rejectReason);
  if (MENU_STAGES.includes(canonical as (typeof MENU_STAGES)[number])) {
    return canonical;
  }
  return HIRING_STAGES.SOURCED;
};
