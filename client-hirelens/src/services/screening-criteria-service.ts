import type { ScreeningCriteriaRequest } from "@hirelens/contracts/rest-onboarding";
import { apiClient } from "@/api/client/api-client";
import type { ScreeningCriteriaResponse } from "@/types/job";
export const postJdFields = async (
  data: ScreeningCriteriaRequest
): Promise<ScreeningCriteriaResponse> => {
  const response = await apiClient.post<ScreeningCriteriaResponse>(
    "/onboarding/post-JD-fields",
    data
  );

  return response.data;
};
