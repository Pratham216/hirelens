import { CHAT_SOCKET_EVENTS } from "@hirelens/contracts/chat-events";
import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { queryKeys } from "@/api/query-keys";
import {
  acquireChatSocket,
  getChatSocket,
  releaseChatSocket,
  scrollMessagesToBottom,
  setChatSocketContext,
} from "@/services/chat-socket";
import { useUnreadCountsStore } from "@/store/stores/chat-store";
import type {
  ChatAttachment,
  ChatConversation,
  ChatMessage,
} from "@/types/chat";
import {
  buildOptimisticMessage,
  clearConversationUnread,
} from "@/utils/parse/chat";

export interface UseChatSocketProps {
  conversationId: string | null;
  currentUserId: string | null;
}

const TYPING_EMIT_THROTTLE_MS = 1000;

export function useChatSocket({
  conversationId,
  currentUserId,
}: UseChatSocketProps) {
  const queryClient = useQueryClient();
  const lastTypingEmitRef = useRef(0);

  setChatSocketContext({
    queryClient,
    conversationId,
    currentUserId,
  });

  useEffect(() => {
    acquireChatSocket();
    return () => {
      releaseChatSocket();
    };
  }, []);
  const sendMessage = useCallback(
    (
      content: string,
      participantIds: string[],
      attachment?: ChatAttachment | null
    ) => {
      const socket = getChatSocket();
      if (!(conversationId && socket?.connected)) {
        return;
      }

      const senderId = currentUserId;
      if (senderId) {
        const optimistic = buildOptimisticMessage({
          conversationId,
          senderId,
          content,
          attachment,
        });
        queryClient.setQueryData<ChatMessage[]>(
          queryKeys.chat.messages(conversationId),
          (old) => [...(old || []), optimistic]
        );
      }

      socket.emit(CHAT_SOCKET_EVENTS.SEND_MESSAGE, {
        conversationId,
        content,
        participantIds,
        attachment: attachment ?? null,
      });
      scrollMessagesToBottom(conversationId);
    },
    [conversationId, queryClient, currentUserId]
  );

  const startTyping = useCallback(() => {
    const socket = getChatSocket();
    if (!(conversationId && socket)) {
      return;
    }
    const now = Date.now();
    if (now - lastTypingEmitRef.current < TYPING_EMIT_THROTTLE_MS) {
      return;
    }
    lastTypingEmitRef.current = now;
    socket.emit(CHAT_SOCKET_EVENTS.TYPING_START, { conversationId });
  }, [conversationId]);

  const stopTyping = useCallback(() => {
    const socket = getChatSocket();
    if (!(conversationId && socket)) {
      return;
    }
    lastTypingEmitRef.current = 0;
    socket.emit(CHAT_SOCKET_EVENTS.TYPING_STOP, { conversationId });
  }, [conversationId]);

  const markRead = useCallback(
    (conversationIdOverride?: string) => {
      const targetId = conversationIdOverride ?? conversationId;
      if (!targetId) {
        return;
      }
      markConversationRead(queryClient, targetId, currentUserId);
    },
    [conversationId, queryClient, currentUserId]
  );

  return { sendMessage, startTyping, stopTyping, markRead };
}

export function markConversationRead(
  queryClient: QueryClient,
  conversationId: string,
  currentUserId: string | null
) {
  useUnreadCountsStore.getState().clearUnread(conversationId);
  queryClient.setQueryData<ChatConversation[]>(
    queryKeys.chat.conversations(),
    (old) => clearConversationUnread(old || [], conversationId, currentUserId)
  );
  const socket = getChatSocket();
  socket?.emit(CHAT_SOCKET_EVENTS.MARK_READ, { conversationId });
}
