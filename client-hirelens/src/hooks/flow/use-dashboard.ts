import { useMemo, useState } from "react";
import type { ProfileListCandidate } from "@/types/candidate-profile";

interface UseDashboardProfileNavigationProps {
  filteredCandidates: ProfileListCandidate[];
}

export function useDashboardProfileNavigation({
  filteredCandidates,
}: UseDashboardProfileNavigationProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );

  const currentCandidateIndex = useMemo(() => {
    return filteredCandidates.findIndex((c) => c._id === selectedCandidateId);
  }, [filteredCandidates, selectedCandidateId]);

  const handleNextCandidate = () => {
    if (
      currentCandidateIndex !== -1 &&
      currentCandidateIndex < filteredCandidates.length - 1
    ) {
      setSelectedCandidateId(filteredCandidates[currentCandidateIndex + 1]._id);
    }
  };

  const handlePreviousCandidate = () => {
    if (currentCandidateIndex > 0) {
      setSelectedCandidateId(filteredCandidates[currentCandidateIndex - 1]._id);
    }
  };

  return {
    selectedCandidateId,
    setSelectedCandidateId,
    currentCandidateIndex,
    handleNextCandidate,
    handlePreviousCandidate,
  };
}

