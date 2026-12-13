import type { Dispatch, SetStateAction } from "react";
import { CandidateProfileModal } from "@/components/overlays/candidate-profile-modal-shell";
import { useCandidateProfileEffects } from "@/hooks/flow/candidate-profile";
import { useCandidateProfileLogic } from "@/hooks/flow/candidate-profile-logic";
import { useCandidateDownloadReport } from "@/hooks/media/use-report-download";
import type { AllFilters } from "@/types/candidate";
import type {
  CandidateData,
  ProfileListCandidate,
  RejectionReasonsMapping,
} from "@/types/candidate-profile";

export interface CandidateProfileContentProps {
  allCandidates: ProfileListCandidate[] | null;
  candidateData: CandidateData;
  candidateId: string | null;
  currentCandidateIndex: number;
  filters?: AllFilters;
  globalCandidatePosition?: number;
  handleHiringStageChange: (
    candidateId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  isClient?: boolean;
  isRefreshing: boolean;
  onClientColumnActionComplete?: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
  refreshCompleted: boolean;
  refetchProfile: () => Promise<unknown>;
  rejectionReasonsMapping: RejectionReasonsMapping;
  setIsRefreshing: (refreshing: boolean) => void;
  setRefreshCompleted: (completed: boolean) => void;
  setRejectionReasonsMapping: Dispatch<SetStateAction<RejectionReasonsMapping>>;
  totalCount?: number;
}

export function CandidateProfileContent({
  allCandidates,
  candidateData,
  candidateId,
  currentCandidateIndex,
  filters,
  globalCandidatePosition,
  handleHiringStageChange,
  isClient = false,
  isRefreshing,
  onClientColumnActionComplete,
  onClose,
  onNext,
  onPrevious,
  refreshCompleted,
  refetchProfile,
  rejectionReasonsMapping,
  setIsRefreshing,
  setRefreshCompleted,
  setRejectionReasonsMapping,
  totalCount,
}: CandidateProfileContentProps) {
  const {
    getCurrentStage,
    handleStageChange,
    buildInitialRejectionReasons,
  } = useCandidateProfileLogic({
    candidateId,
    candidateData,
    allCandidates,
    filters,
    setRejectionReasonsMapping,
    handleHiringStageChange,
    refetchProfile,
    onNext,
    isClient,
  });

  const { isDownloadingReport, handleDownloadReport } =
    useCandidateDownloadReport({
      candidateData,
    });

  const { handleRefreshData } = useCandidateProfileEffects({
    candidateData,
    setRejectionReasonsMapping,
    buildInitialRejectionReasons,
    refetchProfile,
    setIsRefreshing,
    setRefreshCompleted,
  });

  return (
    <CandidateProfileModal
      actions={{
        handleDownloadReport,
        handleRefreshData,
        onClose,
      }}
      candidate={{ candidateData, candidateId }}
      column={{
        columnCandidateIds:
          isClient && allCandidates
            ? allCandidates.map((candidate) => candidate._id)
            : undefined,
        onClientColumnActionComplete,
      }}
      hiring={{
        getCurrentStage,
        handleStageChange,
        rejectionReasonsMapping,
      }}
      navigation={{
        allCandidates,
        currentCandidateIndex,
        globalCandidatePosition,
        totalCount,
        onPrevious,
        onNext,
      }}
      status={{
        isRefreshing,
        refreshCompleted,
        isDownloadingReport,
      }}
    />
  );
}
