import {
  userInformationGuestResponseSchema,
  userInformationHrResponseSchema,
} from "@hirelens/contracts/rest-auth";
import { extractAccessToken } from "@services/auth/session-auth-guard.service";
import { resolveUserInformation } from "@services/auth/user-information.service";
import { buildHrUserInfoPayload } from "@services/auth/user-information-payload.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { respondWith } from "../../../utils/respond-with.util";

const GUEST_MESSAGE = "User Info rendered successfully";

export const userInformation = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const result = await resolveUserInformation(extractAccessToken(req));

    if (result.kind === "guest") {
      respondWith(res, userInformationGuestResponseSchema, {
        message: GUEST_MESSAGE,
        data: { username: "Guest", org: "Unknown" },
        statusCode: StatusCodes.OK,
      });
      return;
    }

    {
      respondWith(res, userInformationHrResponseSchema, {
        message: GUEST_MESSAGE,
        data: buildHrUserInfoPayload(
          result.user,
          result.userHr,
          result.jdsUploaded
        ),
        statusCode: StatusCodes.OK,
      });
      return;
    }

  }
);
