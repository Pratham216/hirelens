import { sendMessageBodySchema } from "@hirelens/contracts/rest-chat";
import { sendMessageResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { sendMessageForUser } from "../../services/chat/conversation-access.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

export const sendMessage = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const userId = String(user._id);

    const conversationId = firstParam(req.params.id) ?? "";
    const { content, attachment } = sendMessageBodySchema.parse(req.body);

    const message = await sendMessageForUser(conversationId, userId, {
      content,
      attachment,
    });

    respondWith(
      res,
      sendMessageResponseSchema,
      {
        message: "Message sent",
        data: message,
      },
      StatusCodes.CREATED
    );
  }
);
