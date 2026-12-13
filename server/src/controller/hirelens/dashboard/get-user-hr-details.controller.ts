import { userHrDetailsResponseSchema } from "@hirelens/contracts/rest-hr-profile";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { getHrProfileContextFlow } from "../../../services/hr-profile/hr-dashboard.service";
import {
  shapeHrProfileResponse,
  signHrProfileResponse,
} from "../../../services/hr-profile/profile-shape.service";
import { parseProfileIndex } from "../../../utils/profile-index.util";
import { respondWith } from "../../../utils/respond-with.util";

export const getUserHrDetails = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    const context = await getHrProfileContextFlow(userId);

    const shaped = shapeHrProfileResponse(
      context.organisation,
      parseProfileIndex(req.query.profileIndex)
    );
    const signed = await signHrProfileResponse(
      shaped.responseData,
      shaped.organizationProfiles
    );

    respondWith(
      res,
      userHrDetailsResponseSchema,
      {
        message: "User HR details fetched successfully",
        data: {
          ...signed.selected,
          organizationProfiles: signed.profiles,
          activeProfileIndex: shaped.activeProfileIndex,
          activeProfileExists: shaped.activeProfileExists,
        },
      },
      StatusCodes.OK
    );
  }
);
