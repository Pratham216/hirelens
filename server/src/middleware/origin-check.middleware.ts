import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "../constants/status-codes";
import { isAllowedRequestOrigin } from "../utils/cors.config";
import { logger } from "../utils/logger";

export function requireAllowedOrigin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const origin = req.header("origin") ?? undefined;
  const referer = req.header("referer") ?? undefined;
  if (isAllowedRequestOrigin(origin, referer)) {
    next();
    return;
  }
  logger.warn(`Origin blocked: ${origin ?? referer}`);
  res.status(StatusCodes.FORBIDDEN).json({
    error: {
      message: "Request origin not allowed",
      code: "ORIGIN_FORBIDDEN",
    },
  });
}
