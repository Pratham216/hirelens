import { useUserData } from "@/hooks/query/use-user";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import type { JdGradingState } from "@/store/stores/jd-grading-store";
import { useJdGradingStore } from "@/store/stores/jd-grading-store";
import { useJdStore } from "@/store/stores/jd-store";
import { useResponsePointsStore } from "@/store/stores/response-points-store";
import type { JDFormState } from "@/types/jd-upload";
import type { CriteriaState, ResponsePoints } from "@/types/job";
import type { UserData } from "@/types/user";

export interface FinalPreviewState {
  jobSummaryPoints: ResponsePoints | null;
  userData: UserData | undefined;
  criteriaState: CriteriaState;
  jdState: JDFormState;
  jdGrading: JdGradingState;
}

export const useFinalPreviewState = (): FinalPreviewState => {
  const userQuery = useUserData();
  const criteriaState = useCriteriaStore((state) => state.criteriaState);
  const jdState = useJdStore((state) => state.jdState);
  const jdGrading = useJdGradingStore((state) => state.jdGrading);
  const jobSummaryPoints = useResponsePointsStore(
    (state) => state.responsePoints
  );

  return {
    jobSummaryPoints,
    userData: userQuery.data,
    criteriaState,
    jdState,
    jdGrading,
  };
};
