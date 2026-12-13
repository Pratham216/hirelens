import {
  getPollingRefetchInterval,
  STANDARD_POLL_INTERVAL_MS,
} from "@hirelens/realtime/polling-fallback";
import { useSocketStatus } from "@hirelens/realtime/use-socket-status";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { useAuth } from "@/hooks/session/use-auth-session";
import type { MappedJob } from "@/types/job";
import type { FilterParams } from "@/utils/filter/navigation-drawer";

import { fetchJobsListPage } from "./use-jobs-queries-helpers";

interface UseJobsListQueryParams {
  userName?: string;
  organization?: string;
  enabled: boolean;
  page: number;
  pageSize: number;
  filters: FilterParams;
}

export interface JobsListData {
  jobs: MappedJob[];
  total: number;
  pageCount: number;
  locations: string[];
  companies: string[];
  jobTypeCounts: Record<string, number>;
  locationCounts: Record<string, number>;
  companyCounts: Record<string, number>;
}

export function useJobsListQuery({
  userName,
  organization,
  enabled,
  page,
  pageSize,
  filters,
}: UseJobsListQueryParams) {
  const { isAuthenticated } = useAuth();
  const { connected } = useSocketStatus();

  return useQuery<JobsListData, Error>({
    queryKey: [
      ...queryKeys.job.list,
      userName,
      organization,
      page,
      pageSize,
      filters,
    ] as const,
    queryFn: async () => {
      const {
        page: _page,
        hasMore: _hasMore,
        ...rest
      } = await fetchJobsListPage({
        userName,
        organization,
        page,
        pageSize,
        filters,
      });
      return rest;
    },
    enabled: enabled && isAuthenticated && Boolean(userName),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
    refetchInterval: getPollingRefetchInterval(
      connected,
      STANDARD_POLL_INTERVAL_MS
    ),
    retry: 1,
  });
}

export interface JobsInfiniteListParams {
  userName?: string;
  organization?: string;
  enabled: boolean;
  pageSize: number;
  filters: FilterParams;
}

export interface JobsListPage extends JobsListData {
  page: number;
  hasMore: boolean;
}

export function useJobsInfiniteListQuery({
  userName,
  organization,
  enabled,
  pageSize,
  filters,
}: JobsInfiniteListParams) {
  const { isAuthenticated } = useAuth();

  return useInfiniteQuery<JobsListPage, Error>({
    queryKey: [
      ...queryKeys.job.list,
      "infinite",
      userName,
      organization,
      pageSize,
      filters,
    ] as const,
    queryFn: ({ pageParam = 1 }) => {
      return fetchJobsListPage({
        userName,
        organization,
        page: pageParam as number,
        pageSize,
        filters,
      });
    },
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
    enabled: enabled && isAuthenticated && Boolean(userName),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
