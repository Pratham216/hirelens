import { useCallback } from "react";
import { useRejectionReasonsMapping } from "@/hooks/mutation/use-job-mutations";
import type { AllFilters } from "@/types/candidate";
import type {
  CandidateData,
  HiringStage,
  ProfileListCandidate,
  RejectionReasonsMapping,
} from "@/types/candidate-profile";
import { normalizeStage } from "@/utils/filter/counts-stage";
import { candidateMatchesHiringStageFilter } from "@/utils/filter/match";

export interface UseCandidateProfileLogicProps {
  candidateId: string | null;
  candidateData: CandidateData;
  allCandidates: ProfileListCandidate[] | null;
  filters: AllFilters | undefined;
  setRejectionReasonsMapping: React.Dispatch<
    React.SetStateAction<RejectionReasonsMapping>
  >;
  handleHiringStageChange: (
    candidateId: string,
    newStage: string,
    reasons: string[]
  ) => Promise<void>;
  refetchProfile: () => Promise<unknown>;
  onNext: () => void;

  isClient?: boolean;
}

export interface UseCandidateProfileLogicReturn {
  getCurrentStage: () => HiringStage;
  handleStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
  buildInitialRejectionReasons: () => RejectionReasonsMapping;
}

export function useCandidateProfileLogic({
  candidateId,
  candidateData,
  allCandidates,
  filters,
  setRejectionReasonsMapping,
  handleHiringStageChange,
  refetchProfile,
  onNext,
  isClient = false,
}: UseCandidateProfileLogicProps): UseCandidateProfileLogicReturn {
  const { updateRejectionReasons, buildInitialRejectionReasons } =
    useRejectionReasonsMapping({
      candidateId,
      candidateDataRejectReason: candidateData?.rejectReason,
      allCandidates,
      setRejectionReasonsMapping,
    });

  const getCurrentStage = useCallback((): HiringStage => {
    return normalizeStage(
      candidateData?.stage,
      candidateData?.rejectReason
    ) as HiringStage;
  }, [candidateData?.stage, candidateData?.rejectReason]);

  const handleStageChange = useCallback(
    async (newStage: string, reasons?: string[]) => {
      if (!candidateId) {
        return;
      }

      const selectedStages = filters?.selectedStages || [];
      const isStillVisible = candidateMatchesHiringStageFilter(
        newStage,
        reasons || [],
        selectedStages
      );

      updateRejectionReasons(newStage, reasons || []);

      await handleHiringStageChange(candidateId, newStage, reasons || []);

      if (isClient) {
        return;
      }

      if (isStillVisible) {
        refetchProfile().catch(() => undefined);
      } else {
        onNext();
      }
    },
    [
      candidateId,
      handleHiringStageChange,
      refetchProfile,
      updateRejectionReasons,
      onNext,
      filters?.selectedStages,
      isClient,
    ]
  );

  return {
    getCurrentStage,
    handleStageChange,
    buildInitialRejectionReasons,
  };
}
