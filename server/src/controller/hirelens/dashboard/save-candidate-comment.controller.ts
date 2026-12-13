import { saveCandidateCommentSchema } from "@hirelens/contracts/rest-dashboard";
import { saveCandidateCommentResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { saveCandidateCommentFlow } from "../../../services/engagement/candidate-comments.service";
import { createRecruiterNotificationFromClientAction } from "../../../services/reminder-send/create-recruiter-notification.util";

import { respondWith } from "../../../utils/respond-with.util";

export const saveCandidateComment = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = saveCandidateCommentSchema.parse(req.body);
    const actor = authedUser(res);
    const hrUserId = String(actor._id);

    const result = await saveCandidateCommentFlow({
      candidateId: body.candidateId,
      comment: body.comment,
      timestamp: body.timestamp,
      hrUserId,
      hrUserName: actor.name ?? "",
    });

    if (hrUserId && result.jobId) {
      await createRecruiterNotificationFromClientAction({
        actorUserId: hrUserId,
        jobId: result.jobId,
        jobApplicationId: result.jobApplicationId,
        type: "comment_added",
        commentPreview: body.comment,
      });
    }

    respondWith(res, saveCandidateCommentResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Comment saved successfully",
      data: {
        commentId: result.commentId,
        candidateId: result.candidateId,
        comment: result.comment,
        timestamp: result.timestamp,
        authorType: result.authorType,
      },
    });
  }
);
