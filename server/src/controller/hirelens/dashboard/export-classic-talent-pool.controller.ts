import { talentPoolQuerySchema } from "@hirelens/contracts/rest-dashboard";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getClassicTalentPoolCsvPayload } from "../../../services/candidate-profile/export-classic-talent-pool.service";
import { sendCsvDownload } from "../../../utils/csv-response.util";

export const exportClassicTalentPool = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const user = authedUser(res);
    const query = talentPoolQuerySchema.parse(req.query);
    const payload = await getClassicTalentPoolCsvPayload({
      ...query,
      userId: String(user._id),
      userEmail: user.email,
    });
    sendCsvDownload(res, payload);
  }
);
