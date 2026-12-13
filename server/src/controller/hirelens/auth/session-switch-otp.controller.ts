import { trackLoginEvent } from "@services/auth/login-activity.service";
import { requestSessionSwitchOtp } from "@services/auth/session-switch.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { loginRequestContext } from "../../../utils/login-request-context.util";

export const sessionSwitchOtp = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const result = await requestSessionSwitchOtp(
      req.body.pending_session_token
    );
    if ("failure" in result) {
      sendSuccess(res, {
        message: result.failure.message,
        statusCode: result.failure.status,
      });
      return;
    }
    await trackLoginEvent({
      userId: result.userId,
      email: result.email,
      type: "otp_sent",
      method: "session_switch",
      context: loginRequestContext(req),
    });
    sendSuccess(res, { message: "We emailed you a sign-in code." });
  }
);
