import { useAppMutation } from "@hirelens/api-client/app-mutations";
import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import {
  getPollingRefetchInterval,
  STANDARD_POLL_INTERVAL_MS,
} from "@hirelens/realtime/polling-fallback";
import { acquireSocket, releaseSocket } from "@hirelens/realtime/socket-client";
import { useSocketStatus } from "@hirelens/realtime/use-socket-status";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { queryKeys } from "@/api/query-keys";
import { captureError } from "@/services/analytics";
import {
  clearRecruiterNotifications,
  fetchRecruiterNotifications,
  fetchRecruiterUnreadCount,
  markRecruiterNotificationsRead,
} from "@/services/notifications-api";

export interface UseRecruiterNotificationsReturn {
  notificationsQuery: ReturnType<typeof useNotificationsListQuery>;
  unreadQuery: ReturnType<typeof useUnreadCountQuery>;
  refresh: () => Promise<void>;
  markSeen: () => Promise<void>;
  clearAll: () => Promise<void>;
}

function useNotificationsListQuery(
  enabled: boolean,
  refetchInterval: number | false
) {
  return useQuery({
    queryKey: queryKeys.notifications.list(50),
    queryFn: () => fetchRecruiterNotifications(50),
    enabled,
    refetchInterval,
    refetchOnWindowFocus: true,
  });
}

function useUnreadCountQuery(
  enabled: boolean,
  refetchInterval: number | false
) {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: fetchRecruiterUnreadCount,
    enabled,
    refetchInterval,
    refetchOnWindowFocus: true,
  });
}

function useRealtimeNotificationInvalidation(enabled: boolean) {
  const queryClient = useQueryClient();
  const { connected } = useSocketStatus();
  const wasConnectedRef = useRef(connected);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const socket = acquireSocket();
    if (!socket) {
      return;
    }
    const invalidateAll = () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    };
    socket.on(REALTIME_EVENTS.NOTIFICATION_NEW, invalidateAll);
    socket.on(REALTIME_EVENTS.NOTIFICATION_UNREAD_COUNT, invalidateAll);
    return () => {
      socket.off(REALTIME_EVENTS.NOTIFICATION_NEW, invalidateAll);
      socket.off(REALTIME_EVENTS.NOTIFICATION_UNREAD_COUNT, invalidateAll);
      releaseSocket();
    };
  }, [enabled, queryClient]);

  useEffect(() => {
    if (enabled && connected && !wasConnectedRef.current) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    }
    wasConnectedRef.current = connected;
  }, [connected, enabled, queryClient]);

  return getPollingRefetchInterval(connected, STANDARD_POLL_INTERVAL_MS);
}

export function useRecruiterNotifications(
  enabled: boolean
): UseRecruiterNotificationsReturn {
  const refetchInterval = useRealtimeNotificationInvalidation(enabled);
  const notificationsQuery = useNotificationsListQuery(
    enabled,
    refetchInterval
  );
  const unreadQuery = useUnreadCountQuery(enabled, refetchInterval);

  const markSeenMutation = useAppMutation({
    mutationFn: markRecruiterNotificationsRead,
    invalidate: [
      queryKeys.notifications.list(50),
      queryKeys.notifications.unreadCount(),
    ],
    onError: (error) => {
      captureError(error, { message: "Failed to mark notifications seen" });
    },
  });

  const clearAllMutation = useAppMutation({
    mutationFn: clearRecruiterNotifications,
    invalidate: [
      queryKeys.notifications.list(50),
      queryKeys.notifications.unreadCount(),
    ],
    onError: (error) => {
      captureError(error, { message: "Failed to clear notifications" });
    },
  });

  const refresh = useCallback(async () => {
    await Promise.all([notificationsQuery.refetch(), unreadQuery.refetch()]);
  }, [notificationsQuery, unreadQuery]);

  const markSeen = useCallback(async () => {
    if (!enabled) {
      return;
    }
    await markSeenMutation.mutateAsync(undefined);
  }, [enabled, markSeenMutation]);

  const clearAll = useCallback(async () => {
    if (!enabled) {
      return;
    }
    await clearAllMutation.mutateAsync();
  }, [enabled, clearAllMutation]);

  return {
    notificationsQuery,
    unreadQuery,
    refresh,
    markSeen,
    clearAll,
  };
}
