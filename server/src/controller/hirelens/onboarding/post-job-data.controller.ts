import {
  jobPostingResponseSchema,
  postJobDataSchema,
} from "@hirelens/contracts/rest-onboarding";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { runPostJobDataFlow } from "../../../services/jd-generation/save-job-data-flow.service";
import { notifyActivityInBackground } from "../../../services/activity/notify-activity.util";
import { respondWith } from "../../../utils/respond-with.util";

export const postJobData = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = postJobDataSchema.parse(req.body);
    const userId = authedUser(res)._id;
    const persistedJobId = await runPostJobDataFlow({ body, userId });

    const isDuplicate = (body as { isDuplicate?: unknown }).isDuplicate === true;
    notifyActivityInBackground({
      actorUserId: userId,
      jobId: persistedJobId,
      type: isDuplicate ? "job_duplicated" : "job_created",
      title: isDuplicate ? "Job duplicated" : "Job published",
      body: (jobTitle) =>
        isDuplicate
          ? `${jobTitle} was created as a copy of an existing job`
          : `${jobTitle} is live and ready for resumes`,
    });

    respondWith(
      res,
      jobPostingResponseSchema,
      {
        message: "Job description saved successfully",
        data: persistedJobId,
      },
      StatusCodes.CREATED
    );
  }
);
