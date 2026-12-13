import { updateCandidateCommentSchema } from "@hirelens/contracts/rest-dashboard";
import { updateCandidateCommentResponseSchema } from "@hirelens/contracts/rest-engagement";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { updateCandidateCommentFlow } from "../../../services/engagement/candidate-comments.service";

import { respondWith } from "../../../utils/respond-with.util";

export const updateCandidateComment = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = updateCandidateCommentSchema.parse(req.body);

    const result = await updateCandidateCommentFlow({
      candidateId: body.candidateId,
      commentId: body.commentId,
      comment: body.comment,
      timestamp: body.timestamp,
    });

    respondWith(res, updateCandidateCommentResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Comment updated successfully",
      data: result,
    });
  }
);
