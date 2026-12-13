import {
  talentPoolQuerySchema,
  talentPoolResponseSchema,
} from "@hirelens/contracts/rest-dashboard";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getTalentPoolCandidatesFlow } from "../../../services/candidate-profile/stage-candidates.service";

import { respondWith } from "../../../utils/respond-with.util";

export const getTalentPool = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const query = talentPoolQuerySchema.parse(req.query);

    const payload = await getTalentPoolCandidatesFlow({
      ...query,
      userId: String(user._id),
      userEmail: user.email,
    });

    respondWith(res, talentPoolResponseSchema, payload);
  }
);
