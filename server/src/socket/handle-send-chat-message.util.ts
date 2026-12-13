import { CHAT_SOCKET_EVENTS } from "@hirelens/contracts/chat-events";
import { sendChatMessagePayloadSchema } from "@hirelens/contracts/chat-socket-schema";
import { conversationRoom, userRoom } from "@hirelens/contracts/realtime-rooms";
import type { Socket } from "socket.io";
import { addMessage, getUnreadCount } from "../queries/chat.queries";
import { findParticipantConversation } from "../services/chat/conversation-access.service";
import { emitToRoom, emitToSender } from "../utils/emit-to-room.util";

interface SocketUser {
  _id: string;
  email: string;
  familyId: string | null;
}

interface SendMessagePayload {
  conversationId: string;
  content: string;
  attachment?: {
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  } | null;
}

export async function handleSendChatMessage(params: {
  socket: Socket;
  user: SocketUser;
  payload: SendMessagePayload;
}): Promise<void> {
  const { socket, user, payload } = params;
  const parsed = sendChatMessagePayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return;
  }
  const { conversationId, content, attachment } = parsed.data;
  const trimmedContent = content?.trim() ?? "";

  if (!(trimmedContent || attachment)) {
    return;
  }

  const conv = await findParticipantConversation(conversationId, user._id);
  if (!conv) {
    return;
  }

  const message = await addMessage({
    conversationId,
    senderId: user._id,
    content: trimmedContent,
    attachment: attachment ?? null,
  });

  const room = conversationRoom(conversationId);

  emitToRoom(room, CHAT_SOCKET_EVENTS.NEW_MESSAGE, message);

  if (!socket.rooms.has(room)) {
    emitToSender(socket, CHAT_SOCKET_EVENTS.NEW_MESSAGE, message);
  }

  for (const recipientId of conv.participants) {
    if (recipientId === user._id) {
      continue;
    }
    emitToRoom(userRoom(recipientId), CHAT_SOCKET_EVENTS.NEW_MESSAGE, message);
    emitToRoom(userRoom(recipientId), CHAT_SOCKET_EVENTS.UNREAD_BADGE_UPDATE, {
      conversationId,
      unreadCount: await getUnreadCount(conversationId, recipientId),
    });
  }
}
