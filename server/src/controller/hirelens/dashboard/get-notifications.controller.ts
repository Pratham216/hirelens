import { notificationsQuerySchema } from "@hirelens/contracts/rest-dashboard";
import { notificationsListResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getNotificationsForUserFlow } from "../../../services/engagement/notifications.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getNotifications = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const query = notificationsQuerySchema.parse(req.query);

    const data = await getNotificationsForUserFlow(userId, query.limit);

    respondWith(res, notificationsListResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Notifications fetched successfully",
      data,
    });
  }
);
