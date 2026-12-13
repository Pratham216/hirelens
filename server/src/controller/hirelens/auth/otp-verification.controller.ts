import { otpVerificationResponseSchema } from "@hirelens/contracts/rest-auth";
import { trackLoginEvent } from "@services/auth/login-activity.service";
import { issueAuthCookies } from "@services/auth/session-auth-guard.service";
import { sessionIdOfAccessToken } from "@services/auth/verify-access-token.util";
import { verifyOtpLogin } from "@services/auth/verify-otp.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { loginRequestContext } from "../../../utils/login-request-context.util";
import { respondWith } from "../../../utils/respond-with.util";
import { sendActiveSessionConflict } from "./utils/session-conflict.util";

export const otpVerification = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email, otp } = req.body;
    const { isForgotPassword } = req.query;

    const context = loginRequestContext(req);
    const result = await verifyOtpLogin({
      email,
      otp,
      brand: "hirelens",
      isForgotPassword: isForgotPassword === "true",
      deviceId: context.deviceId,
    });

    if (result.kind === "forgot-password") {
      sendSuccess(res, { message: "OTP verified successfully" });
      return;
    }

    if (result.kind === "conflict") {
      await trackLoginEvent({
        userId: result.userId,
        email: String(email),
        type: "session_conflict",
        method: "otp",
        context,
      });
      sendActiveSessionConflict(res, result.userId, result.gate);
      return;
    }

    if (result.kind === "failure") {
      sendSuccess(res, {
        message: result.message,
        statusCode: result.status,
      });
      return;
    }

    await trackLoginEvent({
      userId: String(result.user._id),
      email: String(result.user.email ?? email),
      type: "sign_in",
      method: "otp",
      context,
      sessionId: sessionIdOfAccessToken(result.access_token),
    });
    issueAuthCookies(res, {
      access_token: result.access_token,
      refresh_token: result.refresh_token,
    });
    respondWith(res, otpVerificationResponseSchema, {
      message: "OTP verified successfully",
      statusCode: StatusCodes.OK,
      data: {
        user: result.user,
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      },
    });
  }
);
