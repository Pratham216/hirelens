import { coRecruitersResponseSchema } from "@hirelens/contracts/rest-chat-responses";
import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { authedUser } from "../../middleware/auth.middleware";
import { findCoRecruitersForUser } from "../../services/agency/find-co-recruiters.util";
import { respondWith } from "../../utils/respond-with.util";

export const getCoRecruiters = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const data = await findCoRecruitersForUser(user._id.toString());

    respondWith(res, coRecruitersResponseSchema, {
      message: "Co-recruiters fetched successfully",
      data,
    });
  }
);
