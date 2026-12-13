import { cn } from "@hirelens/client-utils/cn";
import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  Copy,
  Download,
  type LucideIcon,
  PencilLine,
  Power,
  Shuffle,
  Upload,
  UserX,
} from "lucide-react";
import type { RecruiterNotification } from "@/types/notifications";
import { getStageTextClass } from "@/utils/format/stage";
import { MenuRow } from "../primitives/menu-row";
import { StageBadge } from "./notification-stage-badge";

export interface NotificationItemProps {
  notification: RecruiterNotification;
  onClick: () => void;
}

interface TypeVisual {
  Icon: LucideIcon;
  tile: string;
}

const NEUTRAL: TypeVisual = { Icon: Bell, tile: "bg-surface-muted text-fg-muted" };

const TYPE_VISUAL: Record<string, TypeVisual> = {
  job_created: { Icon: BriefcaseBusiness, tile: "bg-signal-50 text-signal-600" },
  job_duplicated: { Icon: Copy, tile: "bg-signal-50 text-signal-600" },
  job_edited: { Icon: PencilLine, tile: "bg-brand-100 text-brand-600" },
  job_status_changed: { Icon: Power, tile: "bg-warning-50 text-warning-600" },
  candidates_uploaded: { Icon: Upload, tile: "bg-info-50 text-info-600" },
  candidates_imported: { Icon: Download, tile: "bg-info-50 text-info-600" },
  stage_change: { Icon: Shuffle, tile: "bg-surface-muted text-fg-muted" },
  not_shortlisted: { Icon: UserX, tile: "bg-surface-muted text-danger-600" },
};

function visualFor(notification: RecruiterNotification): TypeVisual {
  const toStage = notification.meta?.toStage?.trim();
  if (toStage) {
    return {
      Icon: toStage === "Rejected" ? UserX : Shuffle,
      tile: cn("bg-surface-muted", getStageTextClass(toStage)),
    };
  }
  return TYPE_VISUAL[notification.type] ?? NEUTRAL;
}

export function formatRelativeTime(value: string | Date): string {
  const date = new Date(value);
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 45) {
    return "Just now";
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.round(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function rejectionReason(notification: RecruiterNotification): string | null {
  if (
    notification.type !== "not_shortlisted" &&
    notification.meta?.toStage !== "Rejected"
  ) {
    return null;
  }
  return notification.meta?.reason?.trim() || null;
}

export function NotificationItem({
  notification,
  onClick,
}: NotificationItemProps) {
  const { createdAt, meta, type } = notification;
  const isUnread = !notification.read;
  const fromStage = meta?.fromStage?.trim() || null;
  const toStage = meta?.toStage?.trim() || null;
  const showStages =
    (type === "stage_change" || type === "not_shortlisted") &&
    Boolean(fromStage || toStage);
  const reason = rejectionReason(notification);
  const { Icon, tile } = visualFor(notification);

  return (
    <MenuRow onSelect={() => onClick()}>
      <span
        className={cn(
          "group relative flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left",
          isUnread && "bg-signal-50/40"
        )}
      >
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            tile
          )}
        >
          <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span
              className={cn(
                "truncate text-fg text-sm",
                isUnread ? "font-semibold" : "font-medium"
              )}
            >
              {notification.title || "Update"}
            </span>
            <time
              className="shrink-0 text-fg-muted text-xs tabular-nums"
              dateTime={new Date(createdAt).toISOString()}
              title={new Date(createdAt).toLocaleString()}
            >
              {formatRelativeTime(createdAt)}
            </time>
          </span>
          <span className="mt-0.5 line-clamp-2 block text-[13px] text-fg-muted leading-snug">
            {notification.body}
          </span>
          {showStages ? (
            <span className="mt-2 flex flex-wrap items-center gap-1.5">
              {fromStage ? <StageBadge stage={fromStage} variant="from" /> : null}
              {fromStage && toStage ? (
                <ArrowRight aria-hidden="true" className="h-3 w-3 text-fg-muted" />
              ) : null}
              {toStage ? <StageBadge stage={toStage} variant="to" /> : null}
            </span>
          ) : null}
          {reason ? (
            <span className="mt-1.5 line-clamp-2 block text-fg-muted text-xs">
              Reason: {reason}
            </span>
          ) : null}
        </span>
        {isUnread ? (
          <span
            aria-label="Unread"
            className="absolute top-3.5 right-1 h-1.5 w-1.5 rounded-full bg-signal-500"
          />
        ) : null}
      </span>
    </MenuRow>
  );
}
