import type { NextFunction, Request, Response } from "express";
import { extractAccessToken } from "../services/auth/session-auth-guard.service";
import {
  AccessTokenVerificationError,
  verifyAccessToken,
} from "../services/auth/verify-access-token.util";
import type { AuthenticatedUser } from "../types/express";
import { unauthorized } from "../utils/http-error.util";
import { logger } from "../utils/logger";
import { captureException } from "../utils/posthog";

const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = extractAccessToken(req);

  if (!token) {
    next(unauthorized("User not authenticated"));
    return;
  }

  try {
    const verified = await verifyAccessToken(token);
    res.locals.user = {
      _id: verified._id,
      email: verified.email,
      name: verified.name,
    } as AuthenticatedUser;
    res.locals.userDocument = verified.userDocument;
    next();
  } catch (error) {
    if (error instanceof AccessTokenVerificationError) {
      next(error);
      return;
    }
    const err = error instanceof Error ? error : new Error("Internal error");
    logger.error("Auth middleware unexpected error", {
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
    captureException(null, err, { path: req.path, method: req.method });
    next(err);
  }
};

export default isAuthenticated;

export function authedUser(res: Response): AuthenticatedUser {
  return res.locals.user as AuthenticatedUser;
}
