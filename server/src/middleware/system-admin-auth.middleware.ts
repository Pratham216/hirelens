import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "../constants/status-codes";
import { extractAccessToken } from "../services/auth/session-auth-guard.service";
import { verifySignedToken } from "../services/auth/verify-access-token.util";
import { httpError } from "../utils/http-error.util";
import { getEnv } from "../utils/runtime-config.util";

interface SystemAdminJwtPayload {
  _id: string;
  email?: string;
  role?: string;
  isSystemAdmin?: boolean;
}

export const isSystemAdminAuthenticated = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const bearer = extractAccessToken(req);

  if (!bearer) {
    next(httpError("System admin not authenticated", StatusCodes.UNAUTHORIZED));
    return;
  }

  const accessTokenSecret =
    getEnv("SYSTEM_ADMIN_ACCESS_TOKEN_SECRET") || getEnv("ACCESS_TOKEN_SECRET");

  if (!accessTokenSecret) {
    next(
      httpError(
        "System admin auth misconfigured",
        StatusCodes.INTERNAL_SERVER_ERROR
      )
    );
    return;
  }

  const decoded = decodeSystemAdminToken(bearer, accessTokenSecret, next);
  if (!decoded) {
    return;
  }
  const isSystemAdmin =
    decoded.role === "system_admin" || decoded.isSystemAdmin === true;

  if (!isSystemAdmin) {
    next(httpError("Forbidden", StatusCodes.FORBIDDEN));
    return;
  }

  (req as Request & { systemAdmin?: SystemAdminJwtPayload }).systemAdmin =
    decoded;

  next();
};

function decodeSystemAdminToken(
  bearer: string,
  secret: string,
  next: NextFunction
): SystemAdminJwtPayload | undefined {
  try {
    return verifySignedToken(bearer, secret) as SystemAdminJwtPayload;
  } catch {
    next(httpError("System admin not authenticated", StatusCodes.UNAUTHORIZED));
    return undefined;
  }
}
