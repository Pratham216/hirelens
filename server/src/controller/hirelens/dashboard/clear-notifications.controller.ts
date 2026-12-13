import { clearNotificationsResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { clearNotificationsForUserFlow } from "../../../services/engagement/notifications.service";
import { emitNotificationUnreadCount } from "../../../utils/emit-to-room.util";
import { respondWith } from "../../../utils/respond-with.util";

export const clearNotifications = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    const { deletedCount } = await clearNotificationsForUserFlow(userId);

    emitNotificationUnreadCount(userId, 0);

    respondWith(res, clearNotificationsResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Notifications cleared",
      data: { deletedCount },
    });
  }
);
