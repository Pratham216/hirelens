import {
  allJobsQuerySchema,
  jobListingsResponseSchema,
} from "@hirelens/contracts/rest-jobs";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { getActiveJobListingsFlow } from "../../../services/jobs-reads/job-listings.service";
import { buildPaginationEnvelope } from "../../../utils/build-pagination-envelope.util";
import { respondWith } from "../../../utils/respond-with.util";
import { signJobCompanyPictures } from "./utils/sign-organisation-image-fields.util";

export const getAllJobs = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const query = allJobsQuerySchema.parse(req.query);

    const { jobs, total, page, limit } = await getActiveJobListingsFlow(query);
    const responseJobs = await signJobCompanyPictures(jobs);

    respondWith(
      res,
      jobListingsResponseSchema,
      {
        data: responseJobs,
        pagination: buildPaginationEnvelope(page, limit, total),
      },
      StatusCodes.OK
    );
  }
);
