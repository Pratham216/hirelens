import type {
  ChatConversationRow,
  ChatMessageRow,
  ConversationReadyResponse,
  ConversationsListResponse,
  CoRecruiterRow,
  CoRecruitersResponse,
  MessagesListResponse,
} from "@hirelens/contracts/rest-chat-responses";
import { apiClient } from "@/api/client/api-client";
import type {
  ChatAttachment,
  ChatConversation,
  ChatMessage,
  CoRecruiter,
} from "@/types/chat";

function toIsoString(value: unknown): string {
  return String(value ?? "");
}

function adaptAttachment(
  attachment: ChatMessageRow["attachment"]
): ChatAttachment | null {
  if (!attachment || typeof attachment.url !== "string") {
    return null;
  }
  return {
    url: attachment.url,
    fileName: attachment.fileName ?? "",
    fileSize: attachment.fileSize ?? 0,
    mimeType: attachment.mimeType ?? "",
  };
}

function adaptConversation(row: ChatConversationRow): ChatConversation {
  return {
    _id: row._id,
    familyId: row.familyId,
    type: row.type,
    title: row.title,
    participants: row.participants,
    lastMessage: row.lastMessage
      ? {
          content: row.lastMessage.content,
          senderId: row.lastMessage.senderId,
          createdAt: toIsoString(row.lastMessage.createdAt),
          attachment: adaptAttachment(row.lastMessage.attachment),
        }
      : null,
    unreadCounts: row.unreadCounts,
    isArchived: row.isArchived,
    createdAt: toIsoString(row.createdAt),
    updatedAt: toIsoString(row.updatedAt),
  };
}

function adaptMessage(row: ChatMessageRow): ChatMessage {
  return {
    _id: row._id,
    conversationId: row.conversationId,
    senderId: row.senderId,
    content: row.content,
    readBy: row.readBy,
    deliveredBy: row.deliveredBy,
    attachment: adaptAttachment(row.attachment),
    deletedAt: row.deletedAt ? toIsoString(row.deletedAt) : null,
    createdAt: toIsoString(row.createdAt),
    updatedAt: toIsoString(row.updatedAt),
  };
}

function adaptCoRecruiter(row: CoRecruiterRow): CoRecruiter {
  return {
    _id: row._id,
    email: row.email,
    name: row.name,
    role: row.role,
  };
}

export interface GetMessagesResult {
  messages: ChatMessage[];
  hasMore: boolean;
  nextCursor: string | null;
}

export const chatApi = {
  getCoRecruiters: async (): Promise<CoRecruiter[]> => {
    const res = await apiClient.get<CoRecruitersResponse>(
      "/chat/co-recruiters"
    );
    return (res.data.data || []).map(adaptCoRecruiter);
  },

  getConversations: async (): Promise<ChatConversation[]> => {
    const res = await apiClient.get<ConversationsListResponse>(
      "/chat/conversations"
    );
    return (res.data.data || []).map(adaptConversation);
  },

  createOrFetchConversation: async (
    participantIds: string[],
    type: "direct" | "group" = "direct"
  ): Promise<ChatConversation> => {
    const res = await apiClient.post<ConversationReadyResponse>(
      "/chat/conversations",
      { participantIds, type }
    );
    return adaptConversation(res.data.data);
  },

  deleteConversation: async (conversationId: string): Promise<void> => {
    await apiClient.delete(`/chat/conversations/${conversationId}`);
  },

  deleteMessage: async (
    conversationId: string,
    messageId: string
  ): Promise<ChatMessage> => {
    const res = await apiClient.delete<{ data: ChatMessageRow }>(
      `/chat/conversations/${conversationId}/messages/${messageId}`
    );
    return adaptMessage(res.data.data);
  },

  hideMessage: async (conversationId: string, messageId: string): Promise<void> => {
    await apiClient.post(
      `/chat/conversations/${conversationId}/messages/${messageId}/hide`
    );
  },

  getMessages: async (
    conversationId: string,
    options: { before?: string; limit?: number } = {}
  ): Promise<GetMessagesResult> => {
    const res = await apiClient.get<MessagesListResponse>(
      `/chat/conversations/${conversationId}/messages`,
      {
        params: { before: options.before, limit: options.limit },
      }
    );
    return {
      messages: (res.data.data || []).map(adaptMessage),
      hasMore: res.data.pagination?.hasMore ?? false,
      nextCursor: res.data.pagination?.nextCursor ?? null,
    };
  },
};
