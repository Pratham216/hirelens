import { avatarTint } from "@/utils/format/avatar-tint";
import { cn } from "@hirelens/client-utils/cn";
import { ChevronDown, X } from "lucide-react";
import { CardButton } from "@/components/primitives/card-button";
import { IconButton } from "@/components/primitives/icon-button";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { useChatSocket } from "../../hooks/session/chat-messages";
import { useFloatingChatDisplay } from "../../hooks/session/use-floating-chat-display";
import { ChatWindow } from "../data-display/chat-window-view";
import { FloatingChatMinimizedTab } from "./floating-dock-minimized-tab";
import {
  CHAT_BAR_HEIGHT,
  CHAT_BLUE_DOT_BORDER,
  CHAT_BLUE_HEADER,
} from "./floating-dock-theme";

export interface FloatingChatWindowProps {
  conversation: ChatConversation;
  currentUserId: string;
  coRecruiters: CoRecruiter[];
  minimized: boolean;
  unreadCount: number;
  typingUserIds: string[];
  onClose: () => void;
  onExpand: () => void;
  onMinimize: () => void;
}

export function FloatingChatWindow({
  conversation,
  currentUserId,
  coRecruiters,
  minimized,
  unreadCount,
  typingUserIds,
  onClose,
  onExpand,
  onMinimize,
}: FloatingChatWindowProps) {
  const { sendMessage, startTyping, stopTyping } = useChatSocket({
    conversationId: conversation._id,
    currentUserId,
  });

  const unread = unreadCount;
  const hasUnread = unread > 0;

  const { displayName, initials } = useFloatingChatDisplay(
    conversation,
    currentUserId,
    coRecruiters
  );

  const handleClose = () => {
    stopTyping();
    onClose();
  };

  const handleMinimize = () => {
    stopTyping();
    onMinimize();
  };

  if (minimized) {
    return (
      <FloatingChatMinimizedTab
        displayName={displayName}
        hasUnread={hasUnread}
        initials={initials}
        onClose={handleClose}
        onExpand={onExpand}
        unread={unread}
      />
    );
  }

  return (
    <div className="flex h-105 w-75 flex-col overflow-hidden rounded-t-lg border border-border border-b-0 bg-white shadow-xl">
      <div
        className={cn(
          "flex shrink-0 items-center gap-2 border-b",
          CHAT_BAR_HEIGHT,
          CHAT_BLUE_HEADER
        )}
      >
        <CardButton
          aria-label={`Minimize chat with ${displayName}`}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
          onClick={handleMinimize}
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
        </CardButton>
        <IconButton
          label={`Minimize chat with ${displayName}`}
          onClick={handleMinimize}
          shape="rounded"
          size="xs"
        >
          <ChevronDown className="h-4 w-4 text-fg-muted" />
        </IconButton>
        <IconButton
          label="Close chat"
          onClick={handleClose}
          shape="rounded"
          size="xs"
        >
          <X className="h-4 w-4 text-fg-muted" />
        </IconButton>
      </div>

      <div className="min-h-0 flex-1">
        <ChatWindow
          conversation={conversation}
          coRecruiters={coRecruiters}
          currentUserId={currentUserId}
          hideHeader
          onBack={handleClose}
          onSendMessage={sendMessage}
          onStartTyping={startTyping}
          onStopTyping={stopTyping}
          typingUserIds={typingUserIds}
        />
      </div>
    </div>
  );
}
