import {
  deleteJobResponseSchema,
  jobIdParamsSchema,
} from "@hirelens/contracts/rest-jobs";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { deleteJobForUser } from "../../../services/job-posting/job-access.service";
import { respondWith } from "../../../utils/respond-with.util";

export const deleteJob = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const { job_id: jobId } = jobIdParamsSchema.parse(req.params);

    await deleteJobForUser(jobId, userId);

    respondWith(
      res,
      deleteJobResponseSchema,
      {
        message: "Job deleted successfully",
        data: { job_id: jobId, deleted: true as const },
      },
      StatusCodes.OK
    );
  }
);
