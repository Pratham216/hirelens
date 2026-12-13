import { useQueryClient } from "@tanstack/react-query";
import { TypingIndicator } from "@/components/feedback/typing-indicator";
import { notify } from "@/services/notify";
import { queryKeys } from "@/api/query-keys";
import { chatApi } from "@/services/chat-api";
import { applyDeletedMessage } from "@/services/chat-socket";
import { MessageInput } from "@/components/forms/message-input";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { useMessages } from "@/hooks/session/chat-message-history";
import type {
  ChatAttachment,
  ChatMessage,
  ChatConversation,
  CoRecruiter,
} from "@/types/chat";
import { resolveCoRecruiterName } from "@/utils/format/names";
import { ChatWindowHeader } from "./chat-window-header";
import { MessageThread } from "./message-thread";

export interface ChatWindowProps {
  conversation: ChatConversation;
  currentUserId: string;
  coRecruiters: CoRecruiter[];
  onBack: () => void;
  onSendMessage: (
    content: string,
    participantIds: string[],
    attachment?: ChatAttachment | null
  ) => void;
  onStartTyping: () => void;
  onStopTyping: () => void;

  typingUserIds: string[];

  hideHeader?: boolean;
}

export function ChatWindow({
  conversation,
  currentUserId,
  coRecruiters,
  onBack,
  onSendMessage,
  onStartTyping,
  onStopTyping,
  typingUserIds,
  hideHeader = false,
}: ChatWindowProps) {
  const { messages, isLoading, hasMore, isLoadingOlder, loadOlder } =
    useMessages(conversation._id);

  const queryClient = useQueryClient();
  const handleDeleteMessage = async (message: { _id: string }) => {
    try {
      const deleted = await chatApi.deleteMessage(conversation._id, message._id);
      applyDeletedMessage(queryClient, deleted);
    } catch {
      notify.error("Couldn't delete the message. Please try again.");
    }
  };

  const handleHideMessage = async (message: { _id: string }) => {
    const key = queryKeys.chat.messages(conversation._id);
    const previous = queryClient.getQueryData<ChatMessage[]>(key);
    queryClient.setQueryData<ChatMessage[]>(key, (old) =>
      old?.filter((m) => m._id !== message._id)
    );
    try {
      await chatApi.hideMessage(conversation._id, message._id);
    } catch {
      queryClient.setQueryData(key, previous);
      notify.error("Couldn't delete the message. Please try again.");
    }
  };

  const otherParticipantIds = conversation.participants.filter(
    (id) => id !== currentUserId
  );

  const typingUserNames = typingUserIds
    .filter((userId) => userId !== currentUserId)
    .map((userId) => {
      const recruiter = coRecruiters.find((r) => r._id === userId);
      return resolveCoRecruiterName(recruiter, userId);
    });

  const handleSend = (content: string, attachment?: ChatAttachment | null) => {
    onSendMessage(content, otherParticipantIds, attachment);
  };

  return (
    <div className="flex h-full w-full flex-col">
      {!hideHeader && (
        <ChatWindowHeader
          conversation={conversation}
          coRecruiters={coRecruiters}
          currentUserId={currentUserId}
          onBack={onBack}
          typingUserIds={typingUserIds}
        />
      )}

      <div className="flex-1 overflow-y-auto bg-surface-muted/60 px-3 py-3 sm:px-5">
        {hasMore && messages.length > 0 && (
          <div className="mb-2 flex justify-center">
            <SecondaryButton
              disabled={isLoadingOlder}
              onClick={() => {
                loadOlder();
              }}
            >
              {isLoadingOlder
                ? "Loading previous messages..."
                : "Load previous messages"}
            </SecondaryButton>
          </div>
        )}
        <MessageThread
          currentUserId={currentUserId}
          isLoading={isLoading}
          messages={messages}
          onDeleteMessage={handleDeleteMessage}
          onHideMessage={handleHideMessage}
          recipients={otherParticipantIds}
        />

        <TypingIndicator typingUserNames={typingUserNames} />
        <div data-chat-messages-end={conversation._id} />
      </div>

      <MessageInput
        onSend={handleSend}
        onStartTyping={onStartTyping}
        onStopTyping={onStopTyping}
      />
    </div>
  );
}
