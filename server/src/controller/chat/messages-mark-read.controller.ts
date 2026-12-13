import { markMessagesReadResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { markMessagesReadForUser } from "../../services/chat/conversation-access.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

export const markMessagesRead = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const userId = String(user._id);
    const conversationId = firstParam(req.params.id) ?? "";

    const markedCount = await markMessagesReadForUser(conversationId, userId);

    respondWith(res, markMessagesReadResponseSchema, {
      message: `Marked ${markedCount} message(s) as read`,
      data: { messagesMarkedRead: markedCount },
    });
  }
);
