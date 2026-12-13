import type { TalentPoolQuery, TalentPoolResponse } from "@hirelens/contracts/rest-dashboard";
import { apiClient } from "@/api/client/api-client";

export interface ClassicTalentPoolQuery {
  page: number;
  limit: number;
  search?: string;
  favoritesOnly?: boolean;
  sourcedBy?: string[];
}

export interface FetchClassicTalentPoolOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

function toTalentPoolQueryParams(
  params: ClassicTalentPoolQuery
): TalentPoolQuery {
  return {
    page: params.page,
    limit: params.limit,
    search: params.search || undefined,
    favoritesOnly: params.favoritesOnly ? "true" : undefined,
    sourcedBy:
      params.sourcedBy && params.sourcedBy.length > 0
        ? params.sourcedBy.join(",")
        : undefined,
  };
}

export const fetchClassicTalentPool = async (
  params: ClassicTalentPoolQuery,
  options?: FetchClassicTalentPoolOptions
): Promise<TalentPoolResponse> => {
  const response = await apiClient.get<TalentPoolResponse>(
    "/dashboard/talent-pool",
    {
      params: toTalentPoolQueryParams(params),
      timeout: options?.timeoutMs,
      signal: options?.signal,
    }
  );
  return response.data;
};

