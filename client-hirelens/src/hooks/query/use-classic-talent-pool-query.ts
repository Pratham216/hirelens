import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { type ClassicTalentPoolQuery, fetchClassicTalentPool } from "@/services/talent-pool/classic-talent-pool-service";

export function useClassicTalentPoolQuery(
  params: ClassicTalentPoolQuery,
  enabled: boolean
) {
  return useQuery({
    queryKey: queryKeys.talentPool.list(params),
    queryFn: ({ signal }) => fetchClassicTalentPool(params, { signal }),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });
}

