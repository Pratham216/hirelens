import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import {
  fetchCronJobLogs,
  fetchCronJobs,
} from "@/services/admin-cron-dashboard-cron-dashboard-api";

export function useCronJobsQuery(token: string | null) {
  return useQuery({
    queryKey: queryKeys.cron.jobs(),
    queryFn: () => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return fetchCronJobs(token);
    },
    enabled: Boolean(token),
  });
}

export function useCronLogsQuery(token: string | null, jobId: string | null) {
  return useQuery({
    queryKey: queryKeys.cron.logs(jobId ?? ""),
    queryFn: () => {
      if (!(token && jobId)) {
        throw new Error("Missing token or job id");
      }
      return fetchCronJobLogs(token, jobId);
    },
    enabled: Boolean(token && jobId),
  });
}
