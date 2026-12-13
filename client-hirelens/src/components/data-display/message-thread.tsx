import { SkeletonList } from "@/components/primitives/ui-kit";
import type { ChatMessage } from "@/types/chat";
import { formatChatDayLabel, getChatDayKey } from "@/utils/format/date-time";
import { MessageBubble } from "./message-bubble";


interface ChatDaySeparatorProps {
  label: string;
}

function ChatDaySeparator({ label }: ChatDaySeparatorProps) {
  if (!label) {
    return null;
  }

  return (
    <div className="my-5 flex items-center gap-3">
      <span className="h-px flex-1 bg-border" />
      <span className="font-medium text-[11px] text-fg-muted uppercase tracking-wider">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export interface MessageThreadProps {
  messages: ChatMessage[];
  currentUserId: string;
  recipients: string[];
  isLoading: boolean;
  onDeleteMessage?: (message: ChatMessage) => Promise<void> | void;
  onHideMessage?: (message: ChatMessage) => Promise<void> | void;
}

export function MessageThread({
  messages,
  currentUserId,
  recipients,
  isLoading,
  onDeleteMessage,
  onHideMessage,
}: MessageThreadProps) {
  const visible = messages;
  if (isLoading) {
    return (
      <div className="p-4">
        <SkeletonList density="table" message="Loading messages" rows={3} />
      </div>
    );
  }

  if (visible.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 py-16 text-center">
        <p className="font-medium text-fg text-sm">No messages yet</p>
        <p className="text-fg-muted text-xs">Say hello to start the conversation.</p>
      </div>
    );
  }

  return (
    <>
      {visible.map((msg, index) => {
        const dayKey = getChatDayKey(msg.createdAt);
        const previousDayKey =
          index > 0 ? getChatDayKey(visible[index - 1]?.createdAt ?? "") : "";
        const showDaySeparator = dayKey.length > 0 && dayKey !== previousDayKey;

        return (
          <div key={msg._id}>
            {showDaySeparator ? (
              <ChatDaySeparator label={formatChatDayLabel(msg.createdAt)} />
            ) : null}
            <MessageBubble
              isContinuation={
                !showDaySeparator &&
                index > 0 &&
                visible[index - 1]?.senderId === msg.senderId
              }
              isOwn={msg.senderId === currentUserId}
              onDelete={onDeleteMessage}
              onDeleteForMe={onHideMessage}
              message={msg}
              recipients={recipients}
            />
          </div>
        );
      })}
    </>
  );
}
