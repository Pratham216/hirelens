import {
  stageCandidatesQuerySchema,
  stageCandidatesResponseSchema,
} from "@hirelens/contracts/rest-dashboard";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getStageCandidatesFlow } from "../../../services/candidate-profile/stage-candidates.service";

import { respondWith } from "../../../utils/respond-with.util";

export const getStageCandidates = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const query = stageCandidatesQuerySchema.parse(req.query);

    const payload = await getStageCandidatesFlow({
      ...query,
      userId: user._id.toString(),
      userEmail: user.email,
    });

    respondWith(res, stageCandidatesResponseSchema, payload);
  }
);
