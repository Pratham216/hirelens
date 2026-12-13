import { deleteUserHrProfileResponseSchema } from "@hirelens/contracts/rest-hr-profile";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  deleteCompanyProfileFlow,
  getHrProfileContextFlow,
} from "../../../services/hr-profile/hr-dashboard.service";
import { httpError } from "../../../utils/http-error.util";
import { parseProfileIndex } from "../../../utils/profile-index.util";
import { respondWith } from "../../../utils/respond-with.util";

export const deleteUserHrProfile = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    const context = await getHrProfileContextFlow(userId);

    const profileIndex = parseProfileIndex(req.query.profileIndex);
    const profileId =
      typeof req.query.profileId === "string" ? req.query.profileId : undefined;
    const result = await deleteCompanyProfileFlow(
      context.organisationId,
      profileIndex,
      profileId
    );
    if (!result?.deleted) {
      return Promise.reject(
        httpError(
          result?.reason || "Could not delete company profile.",
          StatusCodes.CONFLICT
        )
      );
    }

    respondWith(
      res,
      deleteUserHrProfileResponseSchema,
      {
        message: "Company profile deleted successfully",
        data: {
          organizationProfiles: result.profiles,
          deletedProfileIndex: result.deletedProfileIndex,
        },
      },
      StatusCodes.OK
    );
  }
);
