import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { fetchDashboardAnalytics } from "@/services/dashboard/dashboard-api";

export const useDashboardAnalytics = () => {
  return useQuery({
    queryKey: queryKeys.dashboard.analytics(),
    queryFn: fetchDashboardAnalytics,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
  });
};
