import type { ProfileListCandidate } from "@/types/candidate-profile";

export interface UseCandidateProfileQueryProps {
  candidateId: string | null;
  allCandidates: ProfileListCandidate[] | null;
  enabled?: boolean;
}
