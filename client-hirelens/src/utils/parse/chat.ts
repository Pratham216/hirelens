import type {
  ChatAttachment,
  ChatConversation,
  ChatMessage,
} from "@/types/chat";

export interface OptimisticMessageInput {
  conversationId: string;
  senderId: string;
  content: string;
  attachment?: ChatAttachment | null;
}

export const buildOptimisticMessage = ({
  conversationId,
  senderId,
  content,
  attachment,
}: OptimisticMessageInput): ChatMessage => {
  const now = new Date().toISOString();
  return {
    _id: `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    conversationId,
    senderId,
    content,
    readBy: [senderId],
    deliveredBy: [senderId],
    attachment: attachment ?? null,
    createdAt: now,
    updatedAt: now,
  };
};

export const clearConversationUnread = (
  conversations: ChatConversation[],
  conversationId: string,
  currentUserId: string | null
): ChatConversation[] =>
  conversations.map((conv) =>
    conv._id === conversationId && currentUserId
      ? {
          ...conv,
          unreadCounts: {
            ...conv.unreadCounts,
            [currentUserId]: 0,
          },
        }
      : conv
  );
