import { gradingAsyncResponseSchema } from "@hirelens/contracts/rest-onboarding";
import { enqueueAsyncGrading } from "@services/grading/grading-enqueue.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import type { GradingEngine } from "../../../types/grading-engine.type";
import { firstParam } from "../../../utils/first-param.util";
import { notifyActivityInBackground } from "../../../services/activity/notify-activity.util";
import { respondWith } from "../../../utils/respond-with.util";

export const startAsyncGrading = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const job_id = firstParam(req.params.job_id) as string;

    const { isBulkUpload, stage, sourcedFrom, gradingEngine } = req.query as {
      isBulkUpload?: unknown;
      stage?: unknown;
      sourcedFrom?: unknown;
      gradingEngine?: GradingEngine | unknown;
    };

    const { processId } = await enqueueAsyncGrading({
      job_id,
      userId: String(authedUser(res)._id),
      isBulkUpload,
      stage,
      sourcedFrom,
      gradingEngine,
      body: req.body,
    });

    const body = (req.body ?? {}) as { fileUrl?: unknown; contentArray?: unknown };
    const count = Array.isArray(body.fileUrl)
      ? body.fileUrl.length
      : Array.isArray(body.contentArray)
        ? body.contentArray.length
        : 0;
    if (count > 0) {
      notifyActivityInBackground({
        actorUserId: authedUser(res)._id,
        jobId: job_id,
        type: "candidates_uploaded",
        title: count === 1 ? "Resume uploaded" : "Resumes uploaded",
        body: (jobTitle) =>
          `${count} ${count === 1 ? "resume" : "resumes"} uploaded to ${jobTitle}. Screening has started.`,
      });
    }

    respondWith(
      res,
      gradingAsyncResponseSchema,
      {
        statusCode: StatusCodes.OK,
        message: "Grading process started",
        data: { processId },
      },
      StatusCodes.OK
    );
  }
);
