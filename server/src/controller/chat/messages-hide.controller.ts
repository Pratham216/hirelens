import { deleteConversationResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { hideMessageForUser } from "../../queries/chat.queries";
import { findParticipantConversation } from "../../services/chat/conversation-access.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

/** "Delete for me": hides the message from the caller's history on every device. */
export const hideMessage = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const conversationId = firstParam(req.params.id) ?? "";
    const messageId = firstParam(req.params.messageId) ?? "";

    const conversation = await findParticipantConversation(
      conversationId,
      userId
    );
    const hidden = conversation
      ? await hideMessageForUser(conversationId, messageId, userId)
      : false;
    if (!hidden) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "Message not found" });
      return;
    }

    respondWith(res, deleteConversationResponseSchema, {
      message: "Message hidden",
      data: { _id: messageId },
    });
  }
);
