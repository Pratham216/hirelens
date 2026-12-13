import { avatarTint } from "@/utils/format/avatar-tint";
import { cn } from "@hirelens/client-utils/cn";
import { ChevronUp, X } from "lucide-react";
import { CardButton } from "@/components/primitives/card-button";
import { IconButton } from "@/components/primitives/icon-button";
import {
  CHAT_BAR_HEIGHT,
  CHAT_BLUE_DOT_BORDER,
  CHAT_BLUE_HEADER,
} from "./floating-dock-theme";

export function FloatingChatMinimizedTab({
  displayName,
  initials,
  hasUnread,
  unread,
  onExpand,
  onClose,
}: {
  displayName: string;
  initials: string;
  hasUnread: boolean;
  unread: number;
  onExpand: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className={cn(
        "flex w-75 items-center gap-2 rounded-t-lg border border-b-0 shadow-lg transition-colors",
        CHAT_BAR_HEIGHT,
        CHAT_BLUE_HEADER
      )}
    >
      <CardButton
        aria-label={`Open chat with ${displayName}`}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
        onClick={onExpand}
      >
        <div
          className={cn(
            "relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full font-semibold text-sm",
            avatarTint(displayName)
          )}
        >
          {initials}
          <span
            className={cn(
              "absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 bg-success-500",
              CHAT_BLUE_DOT_BORDER
            )}
          />
        </div>
        <span className="min-w-0 flex-1 truncate font-semibold text-sm">
          {displayName}
        </span>
        {hasUnread && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-danger-500 px-1.5 font-bold text-white text-xs">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </CardButton>
      <IconButton
        label={`Expand chat with ${displayName}`}
        onClick={onExpand}
        shape="rounded"
        size="xs"
      >
        <ChevronUp className="h-4 w-4 text-fg-muted" />
      </IconButton>
      <IconButton
        label="Close chat"
        onClick={onClose}
        shape="rounded"
        size="xs"
      >
        <X className="h-4 w-4 text-fg-muted" />
      </IconButton>
    </div>
  );
}
