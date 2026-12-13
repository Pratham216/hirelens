import { registerResponseSchema } from "@hirelens/contracts/rest-auth";
import { registerHrUser } from "@services/auth/register-account.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { respondWith } from "../../../utils/respond-with.util";
import { sanitizeUser } from "../../../utils/sanitize-user.util";

export const register = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const {
      email,
      password,
      cpassword,
      moreDetails,
      firstName,
      lastName,
      companyLinkedIn,
      phoneNumber,
    } = req.body;

    const result = await registerHrUser({
      email,
      password,
      cpassword,
      moreDetails,
      firstName,
      lastName,
      companyLinkedIn,
      phoneNumber,
    });
    if ("failure" in result) {
      sendSuccess(res, {
        message: result.failure.message,
        statusCode: result.failure.status,
      });
      return;
    }

    respondWith(
      res,
      registerResponseSchema,
      {
        message: `OTP Sent to ${email} successfully`,
        statusCode: StatusCodes.CREATED,
        data: sanitizeUser(result.user),
      },
      StatusCodes.CREATED
    );
  }
);
