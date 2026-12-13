import { BellOff } from "lucide-react";
import { resolveNotificationId } from "@hirelens/contracts/notifications";
import type {
  NotificationLinkFields,
  RecruiterNotification,
} from "@/types/notifications";
import { NotificationItem } from "./notification-item";
import { buildNotificationHref } from "./notification-list-view-model";

export interface NotificationListProps {
  notifications: RecruiterNotification[];
  onNavigate: (href: string) => void;
}

export function NotificationList({
  notifications,
  onNavigate,
}: NotificationListProps) {
  const handleNotificationClick = (notification: NotificationLinkFields) => {
    const href = buildNotificationHref(notification);
    if (!href) {
      return;
    }
    onNavigate(href);
  };

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted">
          <BellOff aria-hidden="true" className="h-5 w-5 text-fg-muted" />
        </span>
        <p className="font-semibold text-fg text-sm">You're all caught up</p>
        <p className="max-w-60 text-fg-muted text-xs">
          Job edits, uploads, imports and stage changes will show up here.
        </p>
      </div>
    );
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const groups = [
    {
      label: "Today",
      items: notifications.filter((n) => new Date(n.createdAt) >= startOfToday),
    },
    {
      label: "Earlier",
      items: notifications.filter((n) => new Date(n.createdAt) < startOfToday),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="max-h-[28rem] overflow-y-auto overscroll-contain px-1.5 pb-1.5 [&_[role='menuitem']]:p-0 [&_[role='menuitem']]:focus:bg-surface-muted [&_[role='menuitem']]:rounded-lg">
      {groups.map((group) => (
        <section key={group.label}>
          <h4 className="sticky top-0 z-10 bg-white/95 px-3 pt-3 pb-1.5 font-medium text-[11px] text-fg-muted uppercase tracking-wider backdrop-blur">
            {group.label}
          </h4>
          <div className="flex flex-col gap-0.5">
            {group.items.map((n) => (
              <NotificationItem
                key={resolveNotificationId(n)}
                notification={n}
                onClick={() => handleNotificationClick(n)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
