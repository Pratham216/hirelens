import { loginResponseSchema } from "@hirelens/contracts/rest-auth";
import { trackLoginEvent } from "@services/auth/login-activity.service";
import { loginUser } from "@services/auth/login-user.service";
import { issueAuthCookies } from "@services/auth/session-auth-guard.service";
import { sessionIdOfAccessToken } from "@services/auth/verify-access-token.util";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { loginRequestContext } from "../../../utils/login-request-context.util";
import { respondWith } from "../../../utils/respond-with.util";
import { sanitizeUser } from "../../../utils/sanitize-user.util";
import { sendActiveSessionConflict } from "./utils/session-conflict.util";

export const login = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    const context = loginRequestContext(req);
    const result = await loginUser({
      email,
      password,
      deviceId: context.deviceId,
    });
    if ("failure" in result) {
      sendSuccess(res, {
        message: result.failure.message,
        statusCode: result.failure.status,
      });
      return;
    }
    if ("otpSent" in result) {
      sendSuccess(res, {
        message: `Welcome to HireLens! We sent a code to ${result.otpSent}.`,
        statusCode: StatusCodes.CREATED,
        data: { otp_required: true, email: result.otpSent },
      });
      return;
    }
    if ("conflict" in result) {
      await trackLoginEvent({
        userId: result.conflict,
        email: result.email,
        type: "session_conflict",
        method: "password",
        context,
      });
      sendActiveSessionConflict(res, result.conflict, result.gate);
      return;
    }

    await trackLoginEvent({
      userId: String(result.user._id),
      email: result.user.email,
      type: "sign_in",
      method: "password",
      context,
      sessionId: sessionIdOfAccessToken(result.access_token),
    });
    issueAuthCookies(res, {
      access_token: result.access_token,
      refresh_token: result.refresh_token,
    });
    respondWith(res, loginResponseSchema, {
      message: "User logged in successfully",
      statusCode: StatusCodes.OK,
      data: {
        user: sanitizeUser(result.user),
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      },
    });
  }
);
