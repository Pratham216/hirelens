import {
  jobPostingResponseSchema,
  updateJobDataBodySchema,
} from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { runUpdateJobDataFlow } from "../../../services/jd-generation/save-job-data-update-flow.service";
import { firstParam } from "../../../utils/first-param.util";
import { notifyActivityInBackground } from "../../../services/activity/notify-activity.util";
import { respondWith } from "../../../utils/respond-with.util";

export const updateJobData = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const jobId = firstParam(req.params.job_id) ?? "";

    const persistedJobId = await runUpdateJobDataFlow({
      jobId,
      body: updateJobDataBodySchema.parse(req.body),
      userId: authedUser(res)._id,
    });

    notifyActivityInBackground({
      actorUserId: authedUser(res)._id,
      jobId: persistedJobId || jobId,
      type: "job_edited",
      title: "Job edited",
      body: (jobTitle) => `${jobTitle} was updated`,
    });

    respondWith(
      res,
      jobPostingResponseSchema,
      {
        message: "Job updated successfully",
        data: persistedJobId,
      },
      StatusCodes.OK
    );
  }
);
