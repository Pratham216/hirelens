import { refreshResponseSchema } from "@hirelens/contracts/rest-auth";
import { refreshSession } from "@services/auth/login-user.service";
import { issueAuthCookies } from "@services/auth/session-auth-guard.service";
import { extractRefreshToken } from "@services/auth/session-tokens.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { sendSuccess } from "../../../utils/api-response.util";
import { respondWith } from "../../../utils/respond-with.util";

export const refresh = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const incomingToken = extractRefreshToken(req);
    if (!incomingToken) {
      sendSuccess(res, {
        message: "Refresh token missing",
        statusCode: StatusCodes.UNAUTHORIZED,
      });
      return;
    }

    const result = await refreshSession(incomingToken);
    if ("replaced" in result) {
      return Promise.reject(result.replaced);
    }
    if ("failure" in result) {
      sendSuccess(res, {
        message: result.failure.message,
        statusCode: result.failure.status,
      });
      return;
    }
    const tokens = result.tokens;
    issueAuthCookies(res, tokens);
    respondWith(res, refreshResponseSchema, {
      message: "Tokens refreshed successfully",
      statusCode: StatusCodes.OK,
      data: tokens,
    });
  }
);
