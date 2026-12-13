import CandidateProfile from "@/components/data-display/candidate-profile";
import type { AllFilters, Candidate } from "@/types/candidate";

export interface JobLayoutProfileViewProps {
  allCandidates: Candidate[];
  navigationCandidates: Candidate[];
  isClient: boolean;
  filters: AllFilters;
  selectedCandidateId: string | null;
  currentCandidateIndex: number;
  globalCandidatePosition: number;
  totalFilteredCount: number;
  isOpen: boolean;
  handleHiringStageChange: (
    candidateId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  handleClientColumnActionComplete: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
  closeCandidateProfile: () => void;
  handleNextCandidate: () => void;
  handlePreviousCandidate: () => void;
}

export function JobLayoutProfileView({
  allCandidates,
  navigationCandidates,
  isClient,
  filters,
  selectedCandidateId,
  currentCandidateIndex,
  globalCandidatePosition,
  totalFilteredCount,
  isOpen,
  handleHiringStageChange,
  handleClientColumnActionComplete,
  closeCandidateProfile,
  handleNextCandidate,
  handlePreviousCandidate,
}: JobLayoutProfileViewProps) {
  return (
    <div className="flex items-center justify-center">
      <CandidateProfile
        allCandidates={isClient ? navigationCandidates : allCandidates}
        candidateId={selectedCandidateId}
        currentCandidateIndex={currentCandidateIndex}
        filters={filters}
        globalCandidatePosition={globalCandidatePosition}
        handleHiringStageChange={handleHiringStageChange}
        isClient={isClient}
        isOpen={isOpen}
        onClientColumnActionComplete={handleClientColumnActionComplete}
        onClose={closeCandidateProfile}
        onNext={handleNextCandidate}
        onPrevious={handlePreviousCandidate}
        totalCount={isClient ? navigationCandidates.length : totalFilteredCount}
      />
    </div>
  );
}
