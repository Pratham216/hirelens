import { loginResponseSchema } from "@hirelens/contracts/rest-auth";
import { trackLoginEvent } from "@services/auth/login-activity.service";
import { issueAuthCookies } from "@services/auth/session-auth-guard.service";
import { confirmSessionSwitch } from "@services/auth/session-switch.service";
import { sessionIdOfAccessToken } from "@services/auth/verify-access-token.util";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { loginRequestContext } from "../../../utils/login-request-context.util";
import { respondWith } from "../../../utils/respond-with.util";
import { sanitizeUser } from "../../../utils/sanitize-user.util";

export const confirmLogin = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { pending_session_token, otp } = req.body;

    const context = loginRequestContext(req);
    const result = await confirmSessionSwitch({
      deviceId: context.deviceId,
      pendingToken: pending_session_token,
      otp: otp === undefined ? undefined : String(otp),
    });
    if ("failure" in result) {
      sendSuccess(res, {
        message: result.failure.message,
        statusCode: result.failure.status,
      });
      return;
    }

    const { user, access_token, refresh_token } = result;
    if (result.replacedSessionId) {
      await trackLoginEvent({
        userId: String(user._id),
        email: user.email,
        type: "session_replaced",
        method: "session_switch",
        context,
        replacedSessionId: result.replacedSessionId,
      });
    }
    await trackLoginEvent({
      userId: String(user._id),
      email: user.email,
      type: "sign_in",
      method: result.deviceVerified ? "device_verified" : "session_switch",
      context,
      sessionId: sessionIdOfAccessToken(access_token),
    });
    issueAuthCookies(res, { access_token, refresh_token });
    respondWith(res, loginResponseSchema, {
      message: "User logged in successfully",
      statusCode: StatusCodes.OK,
      data: {
        user: sanitizeUser(user),
        access_token,
        refresh_token,
      },
    });
  }
);
