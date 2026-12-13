import { requestResendOtp } from "@services/auth/otp-request.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";

export const resendOtp = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;
    const { isForgotPassword } = req.query;

    await requestResendOtp(email, isForgotPassword === "true");

    sendSuccess(res, { message: "OTP resent successfully" });
  }
);
