import { listMessagesQuerySchema } from "@hirelens/contracts/rest-chat";
import { messagesListResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { getMessagesForUser } from "../../services/chat/conversation-access.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

export const getMessages = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const userId = String(user._id);
    const conversationId = firstParam(req.params.id) ?? "";
    const query = listMessagesQuerySchema.parse(req.query);
    const before = query.before || undefined;

    const page = await getMessagesForUser(conversationId, userId, {
      before,
      limit: query.limit,
    });

    respondWith(res, messagesListResponseSchema, {
      message: "Messages fetched successfully",
      data: page.messages,
      pagination: {
        limit: page.limit,
        count: page.messages.length,
        before: before ?? null,
        hasMore: page.hasMore,
        nextCursor: page.nextCursor,
      },
      statusCode: StatusCodes.OK,
    });
  }
);
