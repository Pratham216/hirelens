import { CandidateProfileContent } from "@/components/data-display/candidate-profile-content";
import { CandidateProfileStatusDrawer } from "@/components/feedback/candidate-profile-status-drawer";
import { useCandidateProfileState } from "@/hooks/flow/candidate-profile-state";
import { useCandidateProfileQuery } from "@/hooks/query/use-candidate-query";
import type { AllFilters } from "@/types/candidate";
import type { ProfileListCandidate } from "@/types/candidate-profile";

interface CandidateProfileProps {
  handleHiringStageChange: (
    candidateId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  candidateId: string | null;
  allCandidates: ProfileListCandidate[] | null;
  isOpen: boolean;
  onClose: () => void;
  currentCandidateIndex: number;
  globalCandidatePosition?: number;
  onPrevious: () => void;
  onNext: () => void;
  totalCount?: number;
  filters?: AllFilters;
  isClient?: boolean;
  onClientColumnActionComplete?: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
}

function CandidateProfile({
  handleHiringStageChange,
  candidateId,
  isOpen,
  onClose,
  allCandidates,
  currentCandidateIndex,
  globalCandidatePosition,
  onPrevious,
  onNext,
  totalCount,
  filters,
  isClient = false,
  onClientColumnActionComplete,
}: CandidateProfileProps) {
  const profileQuery = useCandidateProfileQuery({
    candidateId,
    allCandidates,
    enabled: isOpen && !!candidateId,
  });

  const {
    isRefreshing,
    setIsRefreshing,
    refreshCompleted,
    setRefreshCompleted,
    rejectionReasonsMapping,
    setRejectionReasonsMapping,
  } = useCandidateProfileState({ candidateId });

  if (!isOpen) {
    return null;
  }

  if (profileQuery.isPending) {
    return null;
  }

  if (profileQuery.isError) {
    return (
      <CandidateProfileStatusDrawer
        onClose={onClose}
        profileError={profileQuery.error}
        refetchProfile={profileQuery.refetch}
        status="error"
      />
    );
  }

  if (!profileQuery.data) {
    return <CandidateProfileStatusDrawer onClose={onClose} status="empty" />;
  }

  return (
    <CandidateProfileContent
      allCandidates={allCandidates}
      candidateData={profileQuery.data}
      candidateId={candidateId}
      currentCandidateIndex={currentCandidateIndex}
      filters={filters}
      globalCandidatePosition={globalCandidatePosition}
      handleHiringStageChange={handleHiringStageChange}
      isClient={isClient}
      isRefreshing={isRefreshing}
      key={candidateId ?? "profile"}
      onClientColumnActionComplete={onClientColumnActionComplete}
      onClose={onClose}
      onNext={onNext}
      onPrevious={onPrevious}
      refetchProfile={profileQuery.refetch}
      refreshCompleted={refreshCompleted}
      rejectionReasonsMapping={rejectionReasonsMapping}
      setIsRefreshing={setIsRefreshing}
      setRefreshCompleted={setRefreshCompleted}
      setRejectionReasonsMapping={setRejectionReasonsMapping}
      totalCount={totalCount}
    />
  );
}

export default CandidateProfile;
