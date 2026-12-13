import { cn } from "@hirelens/client-utils/cn";
import { ArrowLeft, X } from "lucide-react";
import { ChatAvatar } from "./chat-avatar";
import { IconButton } from "@/components/primitives/icon-button";
import type { ChatConversation, CoRecruiter } from "@/types/chat";
import { getChatHeaderSubtitle } from "@/utils/format/chat";
import { resolveCoRecruiterName } from "@/utils/format/names";

export function ChatWindowHeader({
  conversation,
  currentUserId,
  coRecruiters,
  typingUserIds,
  onBack,
}: {
  conversation: ChatConversation;
  currentUserId: string;
  coRecruiters: CoRecruiter[];
  typingUserIds: string[];
  onBack: () => void;
}) {
  const otherParticipantIds = conversation.participants.filter(
    (id) => id !== currentUserId
  );

  const participantNames = otherParticipantIds.map((id) => {
    const recruiter = coRecruiters.find((r) => r._id === id);
    return resolveCoRecruiterName(recruiter, id);
  });

  const participantEmails = otherParticipantIds
    .map((id) => coRecruiters.find((r) => r._id === id)?.email)
    .filter((email): email is string => Boolean(email));

  const typingUserNames = typingUserIds
    .filter((userId) => userId !== currentUserId)
    .map((userId) => {
      const recruiter = coRecruiters.find((r) => r._id === userId);
      return resolveCoRecruiterName(recruiter, userId);
    });

  const title = conversation.title || participantNames.join(", ");
  const isTyping = typingUserNames.length > 0;

  return (
    <div className="flex h-16 shrink-0 items-center gap-3 border-border border-b bg-white px-5">
      <IconButton
        className="md:hidden"
        label="Back to conversations"
        onClick={onBack}
        shape="rounded"
        size="xs"
      >
        <ArrowLeft className="h-4 w-4" />
      </IconButton>
      <ChatAvatar name={title} size="md" />
      <div className="min-w-0 flex-1">
        <div className="truncate font-semibold text-fg text-sm">{title}</div>
        <div
          className={cn(
            "truncate text-xs",
            isTyping ? "text-signal-600" : "text-fg-muted"
          )}
        >
          {getChatHeaderSubtitle(typingUserNames, participantEmails)}
        </div>
      </div>
      <IconButton
        className="hidden md:inline-flex"
        label="Close chat"
        onClick={onBack}
        shape="rounded"
        size="sm"
      >
        <X className="h-4 w-4" />
      </IconButton>
    </div>
  );
}
