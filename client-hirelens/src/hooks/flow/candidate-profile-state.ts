import { useRef, useState } from "react";
import type { RejectionReasonsMapping } from "@/types/candidate-profile";

export interface UseCandidateProfileStateProps {
  candidateId: string | null;
}

export interface UseCandidateProfileStateReturn {
  isRefreshing: boolean;
  setIsRefreshing: (refreshing: boolean) => void;
  refreshCompleted: boolean;
  setRefreshCompleted: (completed: boolean) => void;
  rejectionReasonsMapping: RejectionReasonsMapping;
  setRejectionReasonsMapping: React.Dispatch<
    React.SetStateAction<RejectionReasonsMapping>
  >;
}

export function useCandidateProfileState({
  candidateId,
}: UseCandidateProfileStateProps): UseCandidateProfileStateReturn {
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshCompleted, setRefreshCompleted] = useState<boolean>(false);
  const [rejectionReasonsMapping, setRejectionReasonsMapping] =
    useState<RejectionReasonsMapping>({});

  const prevCandidateIdRef = useRef<string | null>(candidateId);
  if (prevCandidateIdRef.current !== candidateId) {
    prevCandidateIdRef.current = candidateId;
    if (candidateId) {
      setRefreshCompleted(false);
    }
  }

  return {
    isRefreshing,
    setIsRefreshing,
    refreshCompleted,
    setRefreshCompleted,
    rejectionReasonsMapping,
    setRejectionReasonsMapping,
  };
}
