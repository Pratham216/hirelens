import { useRef } from "react";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import { useJdGradingStore } from "@/store/stores/jd-grading-store";
import { useJdStore } from "@/store/stores/jd-store";
import { useResponsePointsStore } from "@/store/stores/response-points-store";
import { createClearJobPostingStates } from "@/utils/storage/keys";

export function useDashboardClearState(shouldClear: boolean) {
  const clearJobPostingStates = createClearJobPostingStates({
    resetJdState: useJdStore.getState().resetJdState,
    resetCriteriaState: useCriteriaStore.getState().resetCriteriaState,
    resetJdGrading: useJdGradingStore.getState().resetJdGrading,
    resetResponsePoints: useResponsePointsStore.getState().resetResponsePoints,
  });
  const didClearJobPostingStatesRef = useRef(false);
  if (!didClearJobPostingStatesRef.current) {
    didClearJobPostingStatesRef.current = true;
    if (shouldClear) {
      clearJobPostingStates();
    }
  }
}
