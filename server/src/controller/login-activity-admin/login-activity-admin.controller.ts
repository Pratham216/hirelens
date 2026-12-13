import {
  loginActivityEventsQuerySchema,
  loginActivityEventsResponseSchema,
  loginActivityStatsResponseSchema,
} from "@hirelens/contracts/rest-login-activity-admin";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import {
  getLoginStatsForAdmin,
  listLoginEventsForAdmin,
} from "../../services/auth/login-activity-admin.service";
import { respondWith } from "../../utils/respond-with.util";

export const getLoginEvents = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const query = loginActivityEventsQuerySchema.parse(req.query);
    const data = await listLoginEventsForAdmin(query);
    respondWith(res, loginActivityEventsResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const getLoginStats = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const data = await getLoginStatsForAdmin();
    respondWith(res, loginActivityStatsResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);
