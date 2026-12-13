import { cancelGradingResponseSchema } from "@hirelens/contracts/rest-onboarding";
import {
  requestGradingCancellation,
  resetGradingCancellation,
} from "@services/grading/grading-cancellation.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const cancelGradingController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const job_id = firstParam(req.params.job_id) as string;
    const { reset } = req.body;

    if (reset) {
      await resetGradingCancellation(job_id);
      respondWith(
        res,
        cancelGradingResponseSchema,
        {
          message: "Cancellation flag reset successfully",
        },
        StatusCodes.OK
      );
      return;
    }

    await requestGradingCancellation(job_id);
    respondWith(
      res,
      cancelGradingResponseSchema,
      {
        message: "Grading cancellation requested successfully",
      },
      StatusCodes.OK
    );
  }
);
