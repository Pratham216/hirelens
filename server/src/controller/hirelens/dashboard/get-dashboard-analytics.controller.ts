import { dashboardAnalyticsResponseSchema } from "@hirelens/contracts/rest-hr-profile";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getDashboardAnalyticsFlow } from "../../../services/hr-profile/hr-dashboard.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getDashboardAnalytics = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    const data = await getDashboardAnalyticsFlow(userId);

    respondWith(res, dashboardAnalyticsResponseSchema, {
      message: "Analytics data fetched successfully",
      data,
    });
  }
);
