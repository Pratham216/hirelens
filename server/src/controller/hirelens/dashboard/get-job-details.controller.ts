import {
  getJobDetailsBodySchema,
  type JobDetailsResponse,
  jobDetailsResponseSchema,
  jobIdParamsSchema,
} from "@hirelens/contracts/rest-jobs";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getJobDetailsFlow } from "../../../services/jobs-reads/job-details.service";
import { respondWith } from "../../../utils/respond-with.util";

export const getJobDetails = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { job_id } = jobIdParamsSchema.parse(req.params);

    const body = getJobDetailsBodySchema.parse(req.body);
    const user = authedUser(res);
    const payload: JobDetailsResponse = await getJobDetailsFlow({
      ...body,
      jobId: job_id,
      userId: user._id,
      userEmail: user.email,
    });

    respondWith(res, jobDetailsResponseSchema, payload, StatusCodes.OK);
  }
);
