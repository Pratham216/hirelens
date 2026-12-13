import { requestForgotOtp } from "@services/auth/otp-request.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";

export const forgotToken = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;

    await requestForgotOtp(email);

    sendSuccess(res, { message: "OTP sent successfully" });
  }
);
