import { createConversationBodySchema } from "@hirelens/contracts/rest-chat";
import { conversationReadyResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { createConversationForUser } from "../../services/chat/conversation-access.service";
import { respondWith } from "../../utils/respond-with.util";

export const createConversation = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const userId = String(user._id);

    const { participantIds, type, title } = createConversationBodySchema.parse(
      req.body
    );

    const conversation = await createConversationForUser(userId, {
      participantIds,
      type,
      title,
    });

    respondWith(res, conversationReadyResponseSchema, {
      message: "Conversation ready",
      data: conversation,
    });
  }
);
