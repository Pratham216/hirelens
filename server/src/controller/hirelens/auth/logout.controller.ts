import { trackLoginEvent } from "@services/auth/login-activity.service";
import { revokeSessionsForLogout } from "@services/auth/logout.service";
import { clearAuthCookies } from "@services/auth/session-auth-guard.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { invalidateCachedAuthUser } from "../../../utils/auth-user-cache.util";
import { loginRequestContext } from "../../../utils/login-request-context.util";

export const logout = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const authed = authedUser(res);
    const userId = String(authed._id);

    const isHrUser = await revokeSessionsForLogout(userId);
    if (isHrUser) {
      await trackLoginEvent({
        userId,
        email: authed.email ?? "",
        type: "sign_out",
        context: loginRequestContext(req),
      });
    }

    await invalidateCachedAuthUser(userId);

    clearAuthCookies(res);

    sendSuccess(res, { message: "User logged out successfully" });
  }
);
