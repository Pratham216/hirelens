import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetchJobsByHR } from "@/api/jobs/jobs-api";
import { queryKeys } from "@/api/query-keys";
import { LIVE_REFETCH_STALE_TIME_MS } from "@/constants/live-refetch.constants";
import { useCompanyProfileQuery } from "@/hooks/query/use-company-query";
import { useUserData } from "@/hooks/query/use-user";
import { fetchDashboardData } from "@/services/dashboard/dashboard-api";
import { fetchStageCandidates } from "@/services/dashboard/stage-candidates-service";
import type { DashboardData } from "@/types/dashboard";
import { resolveCompanyNames } from "@/utils/map/job-adapters";
import { adaptJobsToMappedJobs } from "@/utils/map/job-list";

import type { UseDashboardDropdownsDataProps } from "./dashboard-queries-helpers";
import type { StageCandidatesQueryParams } from "./dashboard-queries-params";

export const useDashboardDataQuery = () => {
  return useQuery<DashboardData>({
    queryKey: queryKeys.dashboard.data(),
    queryFn: async () => {
      const response = await fetchDashboardData();
      return response.data;
    },
    staleTime: 30 * 1000,
    retry: 1,
  });
};

export function useDashboardDropdownsData({
  locationCounts,
}: UseDashboardDropdownsDataProps) {
  const userQuery = useUserData();
  const { data: profileData } = useCompanyProfileQuery();

  const hasMultipleCompanies = useMemo(() => {
    return (
      resolveCompanyNames(profileData, userQuery.data?.organization).length >= 2
    );
  }, [profileData, userQuery.data]);

  const companies = useMemo(() => {
    return resolveCompanyNames(profileData, userQuery.data?.organization);
  }, [profileData, userQuery.data]);

  const locations = useMemo(() => {
    return Object.keys(locationCounts);
  }, [locationCounts]);

  return {
    hasMultipleCompanies,
    companies,
    locations,
  };
}

export function useDashboardJobsQuery(limit = 3) {
  const userQuery = useUserData();

  return useQuery({
    queryKey: queryKeys.dashboard.jobsLatest(limit, userQuery.data?.name),
    queryFn: async () => {
      const user = userQuery.data;
      if (!user?.name) {
        return [];
      }

      const result = await fetchJobsByHR({ page: 1, excludeDrafts: true });

      return adaptJobsToMappedJobs(result.data, {
        userName: user.name,
        organization: user.organization,
      }).slice(0, limit);
    },
    enabled: Boolean(userQuery.data?.name),
    staleTime: 30 * 1000,
  });
}

export function useStageCandidatesQuery(params: StageCandidatesQueryParams) {
  const query = useQuery({
    queryKey: queryKeys.dashboard.stageCandidates(params),
    queryFn: () =>
      fetchStageCandidates(
        params.viewType,
        params.stages,
        params.page,
        params.limit,
        params.search,
        params.companies,
        params.locations,
        params.favoritesOnly
      ),
    placeholderData: keepPreviousData,
    staleTime: LIVE_REFETCH_STALE_TIME_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  return query;
}
