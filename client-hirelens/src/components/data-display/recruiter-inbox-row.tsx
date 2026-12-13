import { cn } from "@hirelens/client-utils/cn";
import { CardButton } from "@/components/primitives/card-button";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { ChatAvatar } from "./chat-avatar";
import { getChatMessagePreview } from "@/utils/feedback/previews";
import { formatChatExactTime } from "@/utils/format/date-time";
import { resolveCoRecruiterName } from "@/utils/format/names";
import { getUnreadForRecruiter } from "@/utils/storage/unread";

export function RecruiterInboxRow({
  recruiter,
  existing,
  selectedConversationId,
  currentUserId,
  starting,
  onOpenInbox,
}: {
  recruiter: CoRecruiter;
  existing: ChatConversation | undefined;
  selectedConversationId: string | null;
  currentUserId: string;
  starting: string | null;
  onOpenInbox: (otherUserId: string) => void;
}) {
  const name = resolveCoRecruiterName(recruiter, recruiter._id);
  const isSelected = existing ? existing._id === selectedConversationId : false;
  const unread = getUnreadForRecruiter(existing, isSelected, currentUserId);
  const preview =
    getChatMessagePreview(existing?.lastMessage) || "";

  const isDeletedPreview = existing?.lastMessage?.content === "Message deleted";

  return (
    <li className="px-2">
      <CardButton
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
          isSelected ? "bg-brand-50" : "hover:bg-surface-muted"
        )}
        onClick={() => {
          onOpenInbox(recruiter._id);
        }}
      >
        <ChatAvatar name={name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={cn(
                "truncate text-fg text-sm",
                unread > 0 || isSelected ? "font-semibold" : "font-medium"
              )}
            >
              {name}
            </span>
            {existing?.lastMessage?.createdAt ? (
              <span className="shrink-0 text-[11px] text-fg-muted tabular-nums">
                {formatChatExactTime(existing.lastMessage.createdAt)}
              </span>
            ) : null}
          </div>
          <div className="mt-0.5 flex items-center justify-between gap-2">
            <p
              className={cn(
                "truncate text-xs",
                unread > 0 ? "font-medium text-fg" : "text-fg-muted",
                (isDeletedPreview || !existing?.lastMessage) && "italic"
              )}
            >
              {starting === recruiter._id
                ? "Opening…"
                : existing?.lastMessage
                  ? preview
                  : recruiter.role
                    ? `${recruiter.role.charAt(0).toUpperCase()}${recruiter.role.slice(1)} · say hello`
                    : "Say hello"}
            </p>
            {unread > 0 ? (
              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-signal-500 px-1.5 font-semibold text-[11px] text-white">
                {unread > 99 ? "99+" : unread}
              </span>
            ) : null}
          </div>
        </div>
      </CardButton>
    </li>
  );
}
