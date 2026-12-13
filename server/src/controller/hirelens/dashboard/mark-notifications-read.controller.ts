import { markNotificationsReadSchema } from "@hirelens/contracts/rest-dashboard";
import { markNotificationsReadResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { markNotificationsReadForUserFlow } from "../../../services/engagement/notifications.service";
import { emitNotificationUnreadCount } from "../../../utils/emit-to-room.util";
import { respondWith } from "../../../utils/respond-with.util";

export const markNotificationsRead = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const body = markNotificationsReadSchema.parse(req.body);

    const { modifiedCount, unreadCount } =
      await markNotificationsReadForUserFlow(userId, body?.ids);
    emitNotificationUnreadCount(userId, unreadCount);

    respondWith(res, markNotificationsReadResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Notifications marked as read",
      data: { modifiedCount },
    });
  }
);
