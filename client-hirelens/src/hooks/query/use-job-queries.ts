import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { SortingState } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import { queryKeys } from "@/api/query-keys";
import { fetchJobDetail } from "@/services/dashboard/dashboard-api";
import { fetchAllJobData } from "@/services/job-more-details/data-service";
import type { AllFilters } from "@/types/candidate";
import type { JobDetailData } from "@/types/dashboard";
import type { JobDataResult, JobPageResult } from "@/types/job-more-details";
import { toJobApiFilters, useJobFacetsQuery } from "./use-job-facets-query";

export const useJobPreviewQuery = (jobId: string | null | undefined) => {
  return useQuery<JobDetailData, Error>({
    queryKey: queryKeys.job.preview(jobId ?? ""),
    queryFn: () => {
      if (!jobId) {
        throw new Error("Job ID is required");
      }
      return fetchJobDetail(jobId);
    },
    enabled: !!jobId,
    staleTime: 30 * 1000,
    retry: 1,
  });
};

export const useJobDataQuery = (
  job_id: string | undefined,
  params?: {
    pagination?: { pageIndex: number; pageSize: number };
    filters?: AllFilters;
    sorting?: SortingState;
    favoritesOnly?: boolean;
  }
) => {
  const { pagination, filters, sorting, favoritesOnly } = params || {};

  const query = useQuery<JobPageResult, Error>({
    queryKey: queryKeys.job.data(
      job_id ?? "",
      pagination,
      filters,
      sorting,
      favoritesOnly ?? false
    ),
    queryFn: ({ signal }) =>
      fetchAllJobData(
        job_id ?? "",
        {
          page: (pagination?.pageIndex ?? 0) + 1,
          limit: pagination?.pageSize ?? 50,
          filters: toJobApiFilters(filters),
          sort: sorting?.[0]
            ? {
                field: sorting[0].id,
                order: sorting[0].desc ? "desc" : "asc",
              }
            : undefined,
          favoritesOnly: favoritesOnly ?? false,
        },
        signal
      ),
    enabled: !!job_id,
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    refetchInterval: false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    gcTime: 5 * 60 * 1000,
    retry: 1,
  });

  const facetsQuery = useJobFacetsQuery(
    job_id,
    filters,
    favoritesOnly ?? false
  );

  const jobData = useMemo<JobDataResult | undefined>(
    () =>
      query.data && {
        ...query.data,
        candidateCounts: facetsQuery.data?.candidateCounts ?? {},
        recentCandidateCounts: facetsQuery.data?.recentCandidateCounts ?? {},
        facets: facetsQuery.data?.facets,
        filteredFacets: facetsQuery.data?.filteredFacets,
      },
    [query.data, facetsQuery.data]
  );

  const refetchPage = query.refetch;
  const refetchFacets = facetsQuery.refetch;
  const refetchJobData = useCallback(
    () => Promise.all([refetchPage(), refetchFacets()]),
    [refetchPage, refetchFacets]
  );

  return {
    jobDataQuery: query,
    jobData,
    refetchJobData,
  };
};
