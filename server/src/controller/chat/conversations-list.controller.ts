import { conversationsListResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { listConversationsForUser } from "../../services/chat/conversation-access.service";
import { respondWith } from "../../utils/respond-with.util";

export const listConversations = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const userId = String(user._id);

    const conversations = await listConversationsForUser(userId);

    respondWith(res, conversationsListResponseSchema, {
      message: "Conversations fetched successfully",
      data: conversations,
    });
  }
);
