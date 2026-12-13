import { CHAT_SOCKET_EVENTS } from "@hirelens/contracts/chat-events";
import {
  acquireChatSocketConnection,
  getChatSocketConnection,
  releaseChatSocketConnection,
} from "@hirelens/realtime/chat-socket-client";
import type { QueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { ENV } from "@/config/env";
import { STORAGE_KEYS } from "@/constants/storage-keys";
// import-direction-exception: socket event callbacks have no hook context, store writes stay at the socket edge
import {
  useChatStore,
  useTypingStore,
  useUnreadCountsStore,
} from "@/store/stores/chat-store";
import type {
  ChatConversation,
  ChatMessage,
  DeliveryReceipt,
  TypingEvent,
  UnreadBadgeUpdate,
} from "@/types/chat";

type ChatSocket = NonNullable<ReturnType<typeof getChatSocketConnection>>;

const TYPING_IDLE_MS = 4000;

let listenersBound = false;
/** Marks a message as deleted in the open thread and the inbox preview. */
export function applyDeletedMessage(
  queryClient: QueryClient | null,
  message: ChatMessage
): void {
  if (!queryClient) {
    return;
  }
  const deletedAt = message.deletedAt ?? new Date().toISOString();
  queryClient.setQueryData<ChatMessage[]>(
    queryKeys.chat.messages(message.conversationId),
    (old) =>
      old?.map((m) =>
        m._id === message._id
          ? { ...m, content: "", attachment: null, deletedAt }
          : m
      )
  );
  queryClient.invalidateQueries({ queryKey: queryKeys.chat.conversations() });
}

let queryClientRef: QueryClient | null = null;
let currentUserId: string | null = null;
const activeConversationIds = new Set<string>();
const typingTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

function scheduleTypingExpiry(convId: string, userId: string) {
  const key = `${convId}:${userId}`;
  const existing = typingTimeouts.get(key);
  if (existing) {
    clearTimeout(existing);
  }
  const timeout = setTimeout(() => {
    useTypingStore.getState().removeTypingUser(convId, userId);
    typingTimeouts.delete(key);
  }, TYPING_IDLE_MS);
  typingTimeouts.set(key, timeout);
}

function zeroConversationUnread(conversationId: string) {
  useUnreadCountsStore.getState().clearUnread(conversationId);

  const userId = currentUserId;
  if (!(queryClientRef && userId)) {
    return;
  }
  queryClientRef.setQueryData<ChatConversation[]>(
    queryKeys.chat.conversations(),
    (old) =>
      (old || []).map((conv) =>
        conv._id === conversationId
          ? {
              ...conv,
              unreadCounts: {
                ...conv.unreadCounts,
                [userId]: 0,
              },
            }
          : conv
      )
  );
}

function markConversationRead(conversationId: string) {
  zeroConversationUnread(conversationId);
  getChatSocketConnection()?.emit(CHAT_SOCKET_EVENTS.MARK_READ, {
    conversationId,
  });
}

function appendMessageToCache(message: ChatMessage) {
  queryClientRef?.setQueryData<ChatMessage[]>(
    queryKeys.chat.messages(message.conversationId),
    (old) => {
      if (!old) {
        return [message];
      }
      if (old.some((m) => m._id === message._id)) {
        return old;
      }
      const withoutOptimistic = old.filter(
        (m) =>
          !(
            m._id.startsWith("temp_") &&
            m.content === message.content &&
            m.senderId === message.senderId
          )
      );
      return [...withoutOptimistic, message];
    }
  );
}

export function scrollMessagesToBottom(
  conversationId: string,
  behavior: ScrollBehavior = "smooth"
): void {
  document
    .querySelector(`[data-chat-messages-end="${conversationId}"]`)
    ?.scrollIntoView({ behavior });
}

function bumpConversationInList(message: ChatMessage, clearUnread: boolean) {
  const userId = currentUserId;
  queryClientRef?.setQueryData<ChatConversation[]>(
    queryKeys.chat.conversations(),
    (old) => {
      if (!old) {
        return old;
      }
      const updated = old.map((conv) =>
        conv._id === message.conversationId
          ? {
              ...conv,
              lastMessage: {
                content: message.content,
                senderId: message.senderId,
                createdAt: message.createdAt,
                attachment: message.attachment,
              },
              updatedAt: message.createdAt,
              unreadCounts:
                clearUnread && userId
                  ? { ...conv.unreadCounts, [userId]: 0 }
                  : conv.unreadCounts,
            }
          : conv
      );
      return [
        ...updated.filter((c) => c._id === message.conversationId),
        ...updated.filter((c) => c._id !== message.conversationId),
      ];
    }
  );
}

function bindListeners(socket: ChatSocket) {
  if (listenersBound) {
    return;
  }
  listenersBound = true;

  const joinActiveConversations = () => {
    for (const conversationId of activeConversationIds) {
      socket.emit(CHAT_SOCKET_EVENTS.JOIN_CONVERSATION, { conversationId });
    }
  };

  socket.on("connect", () => {
    joinActiveConversations();
  });

  if (socket.connected) {
    joinActiveConversations();
  }

  socket.on(CHAT_SOCKET_EVENTS.MESSAGE_DELETED, (message: ChatMessage) => {
    applyDeletedMessage(queryClientRef, message);
  });

  socket.on(CHAT_SOCKET_EVENTS.NEW_MESSAGE, (message: ChatMessage) => {
    const userId = currentUserId;
    const isActive = activeConversationIds.has(message.conversationId);

    if (isActive) {
      appendMessageToCache(message);
      useTypingStore
        .getState()
        .removeTypingUser(message.conversationId, message.senderId);
      markConversationRead(message.conversationId);
      bumpConversationInList(message, true);
      scrollMessagesToBottom(message.conversationId);
      return;
    }

    if (
      message.senderId !== userId &&
      !window.location.pathname.startsWith("/chat")
    ) {
      useChatStore
        .getState()
        .openFloatingWindow(message.conversationId, { minimized: true });
    }

    appendMessageToCache(message);
    bumpConversationInList(message, false);
    queryClientRef?.invalidateQueries({
      queryKey: queryKeys.chat.conversations(),
    });

    if (message.senderId !== userId) {
      getChatSocketConnection()?.emit(CHAT_SOCKET_EVENTS.MESSAGE_RECEIVED, {
        conversationId: message.conversationId,
      });
    }
  });

  socket.on(
    CHAT_SOCKET_EVENTS.TYPING_START,
    ({ userId, conversationId: convId }: TypingEvent) => {
      if (!(convId && userId)) {
        return;
      }
      if (userId === currentUserId) {
        return;
      }
      useTypingStore.getState().addTypingUser(convId, userId);
      scheduleTypingExpiry(convId, userId);
    }
  );

  socket.on(
    CHAT_SOCKET_EVENTS.TYPING_STOP,
    ({ userId, conversationId: convId }: TypingEvent) => {
      if (!(convId && userId)) {
        return;
      }
      if (userId === currentUserId) {
        return;
      }
      useTypingStore.getState().removeTypingUser(convId, userId);
      const key = `${convId}:${userId}`;
      const existing = typingTimeouts.get(key);
      if (existing) {
        clearTimeout(existing);
        typingTimeouts.delete(key);
      }
    }
  );

  socket.on(
    CHAT_SOCKET_EVENTS.READ_RECEIPT,
    ({ userId, conversationId: convId }: TypingEvent) => {
      if (!(convId && userId)) {
        return;
      }
      useTypingStore.getState().removeTypingUser(convId, userId);

      queryClientRef?.setQueryData<ChatMessage[]>(
        queryKeys.chat.messages(convId),
        (old) =>
          (old || []).map((m) =>
            m.readBy.includes(userId)
              ? m
              : { ...m, readBy: [...m.readBy, userId] }
          )
      );
    }
  );

  socket.on(
    CHAT_SOCKET_EVENTS.DELIVERY_RECEIPT,
    ({ conversationId, userId }: DeliveryReceipt) => {
      if (!(conversationId && userId)) {
        return;
      }

      queryClientRef?.setQueryData<ChatMessage[]>(
        queryKeys.chat.messages(conversationId),
        (old) =>
          (old || []).map((m) =>
            m.deliveredBy.includes(userId)
              ? m
              : { ...m, deliveredBy: [...m.deliveredBy, userId] }
          )
      );
    }
  );

  socket.on(
    CHAT_SOCKET_EVENTS.UNREAD_BADGE_UPDATE,
    ({ conversationId: convId, unreadCount }: UnreadBadgeUpdate) => {
      useUnreadCountsStore.getState().setUnreadCount(convId, unreadCount);

      if (
        unreadCount > 0 &&
        !activeConversationIds.has(convId) &&
        !window.location.pathname.startsWith("/chat")
      ) {
        useChatStore.getState().openFloatingWindow(convId, { minimized: true });
        queryClientRef?.invalidateQueries({
          queryKey: queryKeys.chat.conversations(),
        });
      }

      const userId = currentUserId;
      if (unreadCount === 0 && userId) {
        queryClientRef?.setQueryData<ChatConversation[]>(
          queryKeys.chat.conversations(),
          (old) =>
            (old || []).map((conv) =>
              conv._id === convId
                ? {
                    ...conv,
                    unreadCounts: {
                      ...conv.unreadCounts,
                      [userId]: 0,
                    },
                  }
                : conv
            )
        );
      }
    }
  );
}

export function registerActiveConversation(conversationId: string) {
  activeConversationIds.add(conversationId);
  const socket = getChatSocket();
  if (socket?.connected) {
    socket.emit(CHAT_SOCKET_EVENTS.JOIN_CONVERSATION, { conversationId });
    markConversationRead(conversationId);
  } else {
    zeroConversationUnread(conversationId);
  }
}

export function unregisterActiveConversation(conversationId: string) {
  activeConversationIds.delete(conversationId);
  useTypingStore.getState().clearTyping(conversationId);
  const socket = getChatSocket();
  if (socket?.connected) {
    socket.emit(CHAT_SOCKET_EVENTS.LEAVE_CONVERSATION, { conversationId });
  }
}

export function setChatSocketContext(options: {
  // query-client-exception: socket callbacks have no hook context, stored once at init
  queryClient: QueryClient;
  conversationId: string | null;
  currentUserId: string | null;
}) {
  queryClientRef = options.queryClient;
  if (options.currentUserId) {
    currentUserId = options.currentUserId;
  }
}

export function acquireChatSocket(): ChatSocket | null {
  const hadSocket = Boolean(getChatSocketConnection());
  const socket = acquireChatSocketConnection({
    apiUrl: ENV.SOCKET_URL,
    accessTokenCookie: STORAGE_KEYS.ACCESS_TOKEN,
  });
  if (!socket) {
    return null;
  }
  if (!(hadSocket && listenersBound)) {
    listenersBound = false;
    bindListeners(socket);
  }
  return socket;
}

export function releaseChatSocket(): void {
  const before = getChatSocketConnection();
  releaseChatSocketConnection();
  const after = getChatSocketConnection();
  if (before && !after) {
    for (const timeout of typingTimeouts.values()) {
      clearTimeout(timeout);
    }
    typingTimeouts.clear();
    activeConversationIds.clear();
    listenersBound = false;
  }
}

export function getChatSocket(): ChatSocket | null {
  return getChatSocketConnection();
}
