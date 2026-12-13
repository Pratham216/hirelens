import { filterCountsResponseSchema } from "@hirelens/contracts/rest-jobs-reads";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { getJobFilterCountsFlow } from "../../../services/jobs-reads/jobs-filter.service";

import { respondWith } from "../../../utils/respond-with.util";

export const getFilterCounts = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const data = await getJobFilterCountsFlow();

    respondWith(
      res,
      filterCountsResponseSchema,
      {
        message: "Filter counts fetched successfully",
        statusCode: StatusCodes.OK,
        data,
      },
      StatusCodes.OK
    );
  }
);
