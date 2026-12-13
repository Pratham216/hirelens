import { HIRING_STAGES, LEGACY_HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type { HiringStage } from "@/types/candidate-profile";

export function getClientActionVisibility(
  isClient: boolean,
  currentStage: HiringStage
) {
  return {
    showInReviewActions:
      isClient &&
      (currentStage === HIRING_STAGES.CLIENT_REVIEW ||
        currentStage === LEGACY_HIRING_STAGES.CLIENT_PIPELINE),
    showInterviewActions:
      isClient && currentStage === HIRING_STAGES.CLIENT_INTERVIEW,
  };
}

