import type { AxiosResponse } from "@hirelens/api-client/axios-helpers";
import { apiClient } from "@/api/client/api-client";
import type { ApiResponse } from "@/types/candidate-profile";

export const fetchCandidateProfile = async (
  candidateId: string
): Promise<ApiResponse> => {
  const response: AxiosResponse<ApiResponse> = await apiClient.get(
    `/onboarding/candidateprofile/${candidateId}`
  );
  return response.data;
};
