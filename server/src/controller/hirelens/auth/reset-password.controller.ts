import { resetUserPassword } from "@services/auth/password-account.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";

export const resetPassword = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { password, cpassword } = req.body;
    const { email } = req.query;

    const result = await resetUserPassword({
      email: email as string,
      password,
      cpassword,
    });
    if ("failure" in result) {
      sendSuccess(res, {
        message: result.failure.message,
        statusCode: result.failure.status,
      });
      return;
    }

    sendSuccess(res, { message: "Password reset successfully" });
  }
);
