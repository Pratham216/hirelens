import { hiringStageResponseSchema } from "@hirelens/contracts/rest-jobs-reads";
import { applyHiringStageChange } from "@services/jobs-reads/hiring-stage.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";

import { respondWith } from "../../../utils/respond-with.util";

export const updateHiringStage = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { user_id, hiringStage, rejectReason, jobId } = req.body;

    const updatedJobApplication = await applyHiringStageChange({
      applicationId: user_id,
      jobId,
      hiringStage,
      rejectReason,
      actorUserId: String(authedUser(res)._id),
    });

    respondWith(
      res,
      hiringStageResponseSchema,
      {
        message: "Hiring stage updated successfully",
        data: updatedJobApplication,
      },
      StatusCodes.OK
    );
  }
);
