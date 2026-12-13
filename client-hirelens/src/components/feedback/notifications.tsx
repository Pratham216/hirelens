import { Bell } from "lucide-react";
import { useState } from "react";
import { useAnalytics } from "@/hooks/feedback/use-analytics";
import { useRecruiterNotifications } from "../../hooks/flow/dashboard-helpers";
import { IconButton } from "../primitives/icon-button";
import { LinkButton } from "../primitives/link-button";
import { MenuShell } from "../primitives/menu-shell";
import { SkeletonList } from "../primitives/ui-kit";
import { NotificationList } from "./notification-list";

interface NotificationBellProps {
  enabled: boolean;
  onNavigate: (href: string) => void;
}

export function NotificationBell({
  enabled,
  onNavigate,
}: NotificationBellProps) {
  const { captureError } = useAnalytics();
  const [open, setOpen] = useState(false);
  const { notificationsQuery, unreadQuery, markSeen, clearAll } =
    useRecruiterNotifications(enabled);

  if (!enabled) {
    return null;
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      markSeen().catch((error) => {
        captureError(error, { message: "Failed to mark notifications seen:" });
      });
    }
  };

  const unreadCount = (notificationsQuery.data ?? []).filter(
    (n) => !n.read
  ).length;

  const handleNotificationNavigate = (href: string) => {
    onNavigate(href);
    setOpen(false);
  };

  return (
    <MenuShell
      onOpenChange={handleOpenChange}
      open={open}
      placement={{ align: "end", sideOffset: 8 }}
      trigger={
        <IconButton label="Notifications" type="button">
          <Bell className="h-5 w-5 text-fg" />
          {!(unreadQuery.isPending || unreadQuery.isError) &&
            unreadQuery.data > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-500 px-1 font-semibold text-[10px] text-white leading-none ring-2 ring-white">
                {unreadQuery.data > 99 ? "99+" : unreadQuery.data}
              </span>
            )}
        </IconButton>
      }
    >
      <div className="-m-1 w-[26rem] max-w-notification">
        <div className="flex items-center justify-between gap-2 border-border border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-fg text-[15px]">Notifications</h3>
            {unreadCount > 0 ? (
              <span className="rounded-full bg-signal-500 px-1.5 py-0.5 font-semibold text-[11px] text-white leading-none tabular-nums">
                {unreadCount} new
              </span>
            ) : null}
          </div>
          {notificationsQuery.data && notificationsQuery.data.length > 0 ? (
            <button
              className="rounded-md px-2 py-1 font-medium text-fg-muted text-xs transition-colors hover:bg-surface-muted hover:text-fg"
              onClick={() => {
                clearAll().catch((error) => {
                  captureError(error, {
                    message: "Failed to clear notifications:",
                  });
                });
              }}
              type="button"
            >
              Clear all
            </button>
          ) : null}
        </div>
        {notificationsQuery.isPending && (
          <div className="px-4 py-6">
            <SkeletonList
              density="table"
              message="Loading notifications"
              rows={3}
            />
          </div>
        )}
        {notificationsQuery.isError && (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
            <p className="text-danger-600 text-sm">
              Couldn't load notifications. Please try again.
            </p>
            <LinkButton onClick={() => notificationsQuery.refetch()} size="sm">
              Retry
            </LinkButton>
          </div>
        )}
        {notificationsQuery.data && (
          <NotificationList
            notifications={notificationsQuery.data}
            onNavigate={handleNotificationNavigate}
          />
        )}
      </div>
    </MenuShell>
  );
}
