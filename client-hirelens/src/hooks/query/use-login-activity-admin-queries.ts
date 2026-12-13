import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import {
  fetchLoginEvents,
  fetchLoginStats,
  type LoginEventsParams,
} from "@/services/admin-login-activity-api";

export function useLoginStatsQuery(token: string | null) {
  return useQuery({
    queryKey: queryKeys.loginActivityAdmin.stats(),
    queryFn: () => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return fetchLoginStats(token);
    },
    enabled: Boolean(token),
  });
}

export function useLoginEventsQuery(
  token: string | null,
  params: LoginEventsParams
) {
  return useQuery({
    queryKey: queryKeys.loginActivityAdmin.events(params),
    queryFn: () => {
      if (!token) {
        throw new Error("Missing system admin token");
      }
      return fetchLoginEvents(token, params);
    },
    enabled: Boolean(token),
    placeholderData: keepPreviousData,
  });
}
