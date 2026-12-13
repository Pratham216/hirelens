import { takeActionOnJobResponseSchema } from "@hirelens/contracts/rest-jobs-reads";
import { takeActionOnJob as runJobStatusWorkflow } from "@services/jobs-reads/job-action.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";

import { notifyActivityInBackground } from "../../../services/activity/notify-activity.util";
import { respondWith } from "../../../utils/respond-with.util";

export const takeActionOnJob = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { job_id, action } = req.body;

    await runJobStatusWorkflow({
      jobId: job_id,
      action,
      actorUserId: String(authedUser(res)._id),
    });

    const STATUS_COPY: Record<string, [string, string]> = {
      active: ["Job reopened", "is open again"],
      closed: ["Job closed", "was closed"],
    };
    const [title, verb] = STATUS_COPY[String(action)] ?? [
      "Job status changed",
      `is now ${String(action)}`,
    ];
    notifyActivityInBackground({
      actorUserId: authedUser(res)._id,
      jobId: job_id,
      type: "job_status_changed",
      title,
      body: (jobTitle) => `${jobTitle} ${verb}`,
    });

    respondWith(
      res,
      takeActionOnJobResponseSchema,
      {
        message: "Job status updated successfully",
        statusCode: StatusCodes.OK,
      },
      StatusCodes.OK
    );
  }
);
