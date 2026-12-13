import { cn } from "@hirelens/client-utils/cn";
import { ChevronUp, SquarePen } from "lucide-react";
import { CardButton } from "@/components/primitives/card-button";
import { IconButton } from "@/components/primitives/icon-button";

export interface MessagingPanelCollapsedProps {
  userInitials: string;
  hasUnread: boolean;
  unreadPeopleBadge: number;
  onToggle: () => void;
  onNewChat: () => void;
}

export function MessagingPanelCollapsed({
  userInitials,
  hasUnread,
  unreadPeopleBadge,
  onToggle,
  onNewChat,
}: MessagingPanelCollapsedProps) {
  return (
    <div
      className={cn(
        "flex min-h-13 w-full items-center gap-2 rounded-t-lg border border-b-0 px-3 py-2.5 shadow-lg",
        hasUnread
          ? "border-brand-300 bg-brand-200 text-fg"
          : "border-brand-200 bg-brand-100 text-fg"
      )}
    >
      <CardButton
        className={cn(
          "flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left transition-colors",
          hasUnread ? "hover:opacity-90" : "hover:opacity-90"
        )}
        onClick={onToggle}
      >
        <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-500 font-semibold text-sm text-white">
          {userInitials}
          <span
            className={cn(
              "absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 bg-success-500",
              hasUnread ? "border-brand-200" : "border-brand-100"
            )}
          />
        </div>
        <span className="min-w-0 flex-1 font-semibold text-sm">Messaging</span>
        {hasUnread && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-500 px-1.5 font-bold text-white text-xs">
            {unreadPeopleBadge > 99 ? "99+" : unreadPeopleBadge}
          </span>
        )}
      </CardButton>
      <IconButton
        label="New message"
        onClick={onNewChat}
        shape="rounded"
        size="xs"
      >
        <SquarePen className="h-4 w-4 text-fg-muted" />
      </IconButton>
      <IconButton
        label="Expand messaging"
        onClick={onToggle}
        shape="rounded"
        size="xs"
      >
        <ChevronUp className="h-4 w-4 text-fg-muted" />
      </IconButton>
    </div>
  );
}
