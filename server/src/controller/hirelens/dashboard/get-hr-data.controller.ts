import { hrDashboardResponseSchema } from "@hirelens/contracts/rest-hr-profile";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getHrDashboardDataFlow } from "../../../services/hr-profile/hr-dashboard.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getHrData = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);

    const data = await getHrDashboardDataFlow(String(user._id));

    respondWith(res, hrDashboardResponseSchema, {
      message: "HR data fetched successfully",
      data,
    });
  }
);
