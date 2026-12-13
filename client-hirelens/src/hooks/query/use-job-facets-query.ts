import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { fetchJobFacets } from "@/services/job-more-details/data-service";
import type { AllFilters } from "@/types/candidate";
import type { JobFacetsResult } from "@/types/job-more-details";

export const toJobApiFilters = (filters: AllFilters | undefined) =>
  filters
    ? { ...filters, selectedStages: filters.selectedStages || [] }
    : undefined;

export const useJobFacetsQuery = (
  jobId: string | undefined,
  filters: AllFilters | undefined,
  favoritesOnly: boolean
) => {
  return useQuery<JobFacetsResult, Error>({
    queryKey: queryKeys.job.facets(jobId ?? "", filters, favoritesOnly),
    queryFn: ({ signal }) =>
      fetchJobFacets(
        jobId ?? "",
        { filters: toJobApiFilters(filters), favoritesOnly },
        signal
      ),
    enabled: !!jobId,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    gcTime: 5 * 60 * 1000,
    retry: 1,
  });
};
