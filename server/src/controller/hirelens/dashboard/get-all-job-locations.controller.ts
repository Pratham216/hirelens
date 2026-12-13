import { jobLocationsResponseSchema } from "@hirelens/contracts/rest-jobs-reads";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { getActiveJobLocationsFlow } from "../../../services/jobs-reads/jobs-filter.service";

import { respondWith } from "../../../utils/respond-with.util";

export const getAllJobLocations = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const data = await getActiveJobLocationsFlow();

    respondWith(
      res,
      jobLocationsResponseSchema,
      {
        message: "Locations fetched successfully",
        statusCode: StatusCodes.OK,
        data,
      },
      StatusCodes.OK
    );
  }
);
