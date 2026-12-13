import { deleteCandidateCommentSchema } from "@hirelens/contracts/rest-dashboard";
import { deleteCandidateCommentResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { deleteCandidateCommentFlow } from "../../../services/engagement/candidate-comments.service";
import { createRecruiterNotificationFromClientAction } from "../../../services/reminder-send/create-recruiter-notification.util";

import { respondWith } from "../../../utils/respond-with.util";

export const deleteCandidateComment = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = deleteCandidateCommentSchema.parse(req.body);
    const hrUserId = String(authedUser(res)._id);

    const result = await deleteCandidateCommentFlow({
      candidateId: body.candidateId,
      commentId: body.commentId,
      hrUserId,
    });

    if (result.jobId) {
      await createRecruiterNotificationFromClientAction({
        actorUserId: hrUserId,
        jobId: result.jobId,
        jobApplicationId: result.jobApplicationId,
        type: "comment_deleted",
        commentPreview: result.commentPreview,
      });
    }

    respondWith(res, deleteCandidateCommentResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Comment deleted successfully",
      data: {
        commentId: result.commentId,
        candidateId: result.candidateId,
      },
    });
  }
);
