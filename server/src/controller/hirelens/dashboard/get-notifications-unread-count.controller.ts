import { notificationsUnreadCountResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { countUnreadNotificationsFlow } from "../../../services/engagement/notifications.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getNotificationsUnreadCount = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    const count = await countUnreadNotificationsFlow(userId);

    respondWith(res, notificationsUnreadCountResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Unread count fetched successfully",
      data: { count },
    });
  }
);
