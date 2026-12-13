import {
  importSourcesResponseSchema,
  jobsForImportQuerySchema,
} from "@hirelens/contracts/rest-dashboard";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getImportSourceJobsFlow } from "../../../services/bulk-import/import-sources.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getJobsForImport = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const query = jobsForImportQuerySchema.parse(req.query);
    const actor = authedUser(res);
    const userId = String(actor._id);
    const userEmail = actor.email;

    const { jobs, sourcingOptions: sourcingOptionsWithCounts } =
      await getImportSourceJobsFlow(userId, userEmail, query);

    respondWith(
      res,
      importSourcesResponseSchema,
      {
        message: "Jobs fetched successfully",
        data: { jobs, sourcingOptions: sourcingOptionsWithCounts },
      },
      StatusCodes.OK
    );
  }
);
