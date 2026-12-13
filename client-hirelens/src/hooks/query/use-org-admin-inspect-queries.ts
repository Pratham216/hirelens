import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import {
  fetchAdminJobRecord,
  fetchAdminUserRecord,
  fetchAdminUserSearch,
} from "@/services/admin-org-dashboard-org-admin-api";

export function useAdminUserSearchQuery(token: string | null, q: string) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.userSearch(q),
    queryFn: () => {
      if (!(token && q)) {
        throw new Error("Missing token or query");
      }
      return fetchAdminUserSearch(token, q);
    },
    enabled: Boolean(token && q.length > 1),
  });
}

export function useAdminUserRecordQuery(
  token: string | null,
  userId: string | null
) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.userRecord(userId ?? ""),
    queryFn: () => {
      if (!(token && userId)) {
        throw new Error("Missing token or user id");
      }
      return fetchAdminUserRecord(token, userId);
    },
    enabled: Boolean(token && userId),
  });
}

export function useAdminJobRecordQuery(
  token: string | null,
  jobId: string | null
) {
  return useQuery({
    queryKey: queryKeys.orgAdmin.jobRecord(jobId ?? ""),
    queryFn: () => {
      if (!(token && jobId)) {
        throw new Error("Missing token or job id");
      }
      return fetchAdminJobRecord(token, jobId);
    },
    enabled: Boolean(token && jobId),
  });
}
