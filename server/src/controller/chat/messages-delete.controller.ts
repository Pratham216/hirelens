import { CHAT_SOCKET_EVENTS } from "@hirelens/contracts/chat-events";
import { conversationRoom, userRoom } from "@hirelens/contracts/realtime-rooms";
import { deleteMessageResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { softDeleteOwnMessage } from "../../queries/chat.queries";
import { findParticipantConversation } from "../../services/chat/conversation-access.service";
import { emitToRoom } from "../../utils/emit-to-room.util";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

export const deleteMessage = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const conversationId = firstParam(req.params.id) ?? "";
    const messageId = firstParam(req.params.messageId) ?? "";

    const conversation = await findParticipantConversation(
      conversationId,
      userId
    );
    const deleted = conversation
      ? await softDeleteOwnMessage(conversationId, messageId, userId)
      : null;
    if (!(conversation && deleted)) {
      res
        .status(StatusCodes.NOT_FOUND)
        .json({ message: "Message not found or not yours to delete" });
      return;
    }

    emitToRoom(
      conversationRoom(conversationId),
      CHAT_SOCKET_EVENTS.MESSAGE_DELETED,
      deleted
    );
    for (const participantId of conversation.participants) {
      emitToRoom(
        userRoom(participantId),
        CHAT_SOCKET_EVENTS.MESSAGE_DELETED,
        deleted
      );
    }

    respondWith(res, deleteMessageResponseSchema, {
      message: "Message deleted",
      data: deleted,
    });
  }
);
