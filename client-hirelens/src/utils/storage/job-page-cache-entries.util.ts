import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import type { JobDataResult } from "@/types/job-more-details";

export function getJobPageCacheEntries(
  queryClient: QueryClient,
  jobId: string
): [readonly unknown[], JobDataResult][] {
  const entries = queryClient.getQueriesData<JobDataResult>({
    queryKey: queryKeys.job.detail(jobId),
  });
  return entries.filter((entry): entry is [readonly unknown[], JobDataResult] =>
    Array.isArray(entry[1]?.candidates)
  );
}
