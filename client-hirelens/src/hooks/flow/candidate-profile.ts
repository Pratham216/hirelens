import { useCallback, useMemo, useRef } from "react";
import { captureError } from "@/services/analytics";
import type { CandidateData, RejectionReasonsMapping } from "@/types/candidate-profile";

export interface UseCandidateProfileEffectsProps {
  candidateData: CandidateData;
  setRejectionReasonsMapping: React.Dispatch<
    React.SetStateAction<RejectionReasonsMapping>
  >;
  buildInitialRejectionReasons: () => RejectionReasonsMapping;
  refetchProfile: () => Promise<unknown>;
  setIsRefreshing: (refreshing: boolean) => void;
  setRefreshCompleted: (completed: boolean) => void;
}

export function useCandidateProfileEffects({
  setRejectionReasonsMapping,
  buildInitialRejectionReasons,
  refetchProfile,
  setIsRefreshing,
  setRefreshCompleted,
}: UseCandidateProfileEffectsProps) {
  const handleRefreshData = useCallback(async () => {
    setIsRefreshing(true);
    setRefreshCompleted(false);
    await refetchProfile().then(
      () => {
        setIsRefreshing(false);
        setRefreshCompleted(true);
      },
      (error) => {
        captureError(error, { message: "Failed to refresh candidate data:" });
        setIsRefreshing(false);
        setRefreshCompleted(true);
      }
    );
  }, [refetchProfile, setIsRefreshing, setRefreshCompleted]);

  const initialRejectionReasons = useMemo(
    () => buildInitialRejectionReasons(),
    [buildInitialRejectionReasons]
  );
  const initialReasonsKey = useMemo(
    () => JSON.stringify(initialRejectionReasons),
    [initialRejectionReasons]
  );
  const prevReasonsKeyRef = useRef(initialReasonsKey);
  if (prevReasonsKeyRef.current !== initialReasonsKey) {
    prevReasonsKeyRef.current = initialReasonsKey;
    setRejectionReasonsMapping(initialRejectionReasons);
  }

  return {
    handleRefreshData,
  };
}
