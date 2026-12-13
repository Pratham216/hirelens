import {
  canonicalizeHiringStage,
  HIRING_STAGES,
  isClientNotShortlistedRejection,
  LEGACY_HIRING_STAGES,
} from "@hirelens/contracts/hiring-stages";

export function candidateMatchesHiringStageFilter(
  stage: string | undefined | null,
  rejectReason: string[] | null | undefined,
  selectedStages: string[]
): boolean {
  if (selectedStages.length === 0) {
    return true;
  }

  const rawStage =
    !stage || stage.trim() === "" ? HIRING_STAGES.SOURCED : stage;
  const displayStage = canonicalizeHiringStage(rawStage, rejectReason);

  if (selectedStages.includes(displayStage)) {
    return true;
  }

  if (
    selectedStages.includes(HIRING_STAGES.REJECTED) &&
    rawStage === HIRING_STAGES.REJECTED
  ) {
    return !isClientNotShortlistedRejection(rejectReason);
  }

  if (
    selectedStages.includes(HIRING_STAGES.SCREENING_REJECT) &&
    rawStage === LEGACY_HIRING_STAGES.CALL_REJECT
  ) {
    return true;
  }
  if (
    selectedStages.includes(HIRING_STAGES.INTERNAL_INTERVIEW_Q) &&
    rawStage === LEGACY_HIRING_STAGES.INTERVIEW_Q
  ) {
    return true;
  }

  return false;
}
