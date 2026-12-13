import {
  checkDuplicateApplicationBodySchema,
  duplicateFoundResponseSchema,
  noDuplicateResponseSchema,
} from "@hirelens/contracts/rest-applications";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { checkDuplicateApplicationFlow } from "../../../services/application-submission/job-submit.service";
import { respondWith } from "../../../utils/respond-with.util";

export const checkDuplicateApplication = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { jobId, email } = checkDuplicateApplicationBodySchema.parse(
      req.body
    );

    const duplicateData = await checkDuplicateApplicationFlow(jobId, email);

    if (!duplicateData) {
      respondWith(
        res,
        noDuplicateResponseSchema,
        {
          message: "No duplicate application found",
          data: { duplicate: false as const },
        },
        StatusCodes.OK
      );
      return;
    }

    respondWith(
      res,
      duplicateFoundResponseSchema,
      {
        message:
          "You've already applied using this email ID. Please try again with a different email ID.",
        data: duplicateData,
      },
      StatusCodes.CONFLICT
    );
  }
);
