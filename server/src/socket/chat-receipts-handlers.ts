import {
  CHAT_SOCKET_EVENTS,
  type ChatSocketEvent,
} from "@hirelens/contracts/chat-events";
import { resolveConversationIdPayload } from "@hirelens/contracts/chat-socket-schema";
import { conversationRoom, userRoom } from "@hirelens/contracts/realtime-rooms";
import type { Socket } from "socket.io";
import { markAllDelivered, markAllRead } from "../queries/chat.queries";
import { findParticipantConversation } from "../services/chat/conversation-access.service";
import { emitToRoom, emitToRoomOthers } from "../utils/emit-to-room.util";

export interface ReceiptSocketUser {
  _id: string;
  email: string;
  familyId: string | null;
}

interface ConversationPayload {
  conversationId: string;
}

function broadcastDeliveryReceipt(
  socket: Socket,
  conversationId: string,
  participants: string[],
  userId: string
): void {
  const receipt = { conversationId, userId };
  emitToRoomOthers(
    socket,
    conversationRoom(conversationId),
    CHAT_SOCKET_EVENTS.DELIVERY_RECEIPT,
    receipt
  );
  for (const participantId of participants) {
    if (participantId === userId) {
      continue;
    }
    emitToRoom(
      userRoom(participantId),
      CHAT_SOCKET_EVENTS.DELIVERY_RECEIPT,
      receipt
    );
  }
}

export function registerChatReceiptHandlers(
  socket: Socket,
  user: ReceiptSocketUser
): void {
  const emitTyping = async (event: ChatSocketEvent, conversationId: string) => {
    const conv = await findParticipantConversation(conversationId, user._id);
    if (!conv) {
      return;
    }

    const payload = { conversationId, userId: user._id };

    emitToRoom(conversationRoom(conversationId), event, payload);

    for (const participantId of conv.participants) {
      if (participantId !== user._id) {
        emitToRoom(userRoom(participantId), event, payload);
      }
    }
  };

  socket.on(
    CHAT_SOCKET_EVENTS.MESSAGE_RECEIVED,
    async (payload: ConversationPayload | string) => {
      const conversationId = resolveConversationIdPayload(payload);
      if (!conversationId) {
        return;
      }
      const conv = await findParticipantConversation(conversationId, user._id);
      if (!conv) {
        return;
      }
      await markAllDelivered(conversationId, user._id);
      broadcastDeliveryReceipt(
        socket,
        conversationId,
        conv.participants,
        user._id
      );
    }
  );

  const handleTyping = (
    event: ChatSocketEvent,
    payload: ConversationPayload | string
  ): void => {
    const conversationId = resolveConversationIdPayload(payload);
    if (!conversationId) {
      return;
    }
    emitTyping(event, conversationId);
  };

  socket.on(CHAT_SOCKET_EVENTS.TYPING_START, (payload) =>
    handleTyping(CHAT_SOCKET_EVENTS.TYPING_START, payload)
  );

  socket.on(CHAT_SOCKET_EVENTS.TYPING_STOP, (payload) =>
    handleTyping(CHAT_SOCKET_EVENTS.TYPING_STOP, payload)
  );

  socket.on(
    CHAT_SOCKET_EVENTS.MARK_READ,
    async ({ conversationId }: ConversationPayload) => {
      const validConversationId = resolveConversationIdPayload({
        conversationId,
      });
      if (!validConversationId) {
        return;
      }

      const conv = await findParticipantConversation(
        validConversationId,
        user._id
      );
      if (!conv) {
        return;
      }
      await markAllRead(validConversationId, user._id);
      emitToRoomOthers(
        socket,
        conversationRoom(validConversationId),
        CHAT_SOCKET_EVENTS.READ_RECEIPT,
        {
          conversationId: validConversationId,
          userId: user._id,
        }
      );
      emitToRoom(userRoom(user._id), CHAT_SOCKET_EVENTS.UNREAD_BADGE_UPDATE, {
        conversationId: validConversationId,
        unreadCount: 0,
      });
    }
  );
}
