import { useQuery } from "@tanstack/react-query";
import { LIVE_REFETCH_STALE_TIME_MS } from "@/constants/live-refetch.constants";
import { fetchCandidateProfile } from "@/services/candidate-profile/fetch-candidate-profile";
import { adaptCandidateProfileResponse } from "@/services/candidate-profile/transform-transform-api-response-to-candidate-data";
import { candidateProfileQueryKey } from "@/utils/storage/cache";
import type { UseCandidateProfileQueryProps } from "./candidate-query-helpers";


export const useCandidateProfileQuery = ({
  candidateId,
  allCandidates,
  enabled = true,
}: UseCandidateProfileQueryProps) => {
  const query = useQuery({
    queryKey: candidateProfileQueryKey(candidateId),
    queryFn: async () => {
      if (!candidateId) {
        throw new Error("Candidate ID is required");
      }
      const apiResponse = await fetchCandidateProfile(candidateId);
      return adaptCandidateProfileResponse(
        apiResponse,
        allCandidates,
        candidateId
      );
    },
    enabled: enabled && !!candidateId,
    staleTime: LIVE_REFETCH_STALE_TIME_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    gcTime: 5 * 60 * 1000,
    retry: 1,
  });

  return query;
};
