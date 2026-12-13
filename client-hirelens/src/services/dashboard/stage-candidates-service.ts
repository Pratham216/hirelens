import { apiClient } from "@/api/client/api-client";
import type { StageCandidatesResponse } from "@/types/dashboard";

export const fetchStageCandidates = async (
  group: "shortlisted",
  stages: string,
  page: number,
  limit: number,
  search: string,
  companies?: string,
  locations?: string,
  favoritesOnly?: boolean
): Promise<StageCandidatesResponse> => {
  const response = await apiClient.get<StageCandidatesResponse>(
    "/dashboard/candidates-by-stage-group",
    {
      params: {
        group,
        stages,
        page,
        limit,
        search,
        companies,
        locations,
        favoritesOnly,
      },
    }
  );
  return response.data;
};
