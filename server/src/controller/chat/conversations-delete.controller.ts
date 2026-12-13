import { deleteConversationResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { deleteConversationForUser } from "../../services/chat/conversation-access.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

export const deleteConversation = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const userId = String(user._id);
    const conversationId = firstParam(req.params.id) ?? "";

    await deleteConversationForUser(conversationId, userId);

    respondWith(res, deleteConversationResponseSchema, {
      message: "Conversation deleted",
      data: { _id: conversationId },
    });
  }
);
