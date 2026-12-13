import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger";
import { captureEvent } from "../utils/posthog";
import {
  getRequestId,
  isE2EVerboseEnabled,
} from "../utils/request-verbose.util";

const SLOW_REQUEST_THRESHOLD_MS = 800;

type RequestWithId = Request & { requestId?: string };

function readRequestId(req: Request): string | undefined {
  const candidate = (req as RequestWithId).requestId;
  return typeof candidate === "string" && candidate.length > 0
    ? candidate
    : undefined;
}

export function requestDurationMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();
  const method = req.method;
  const url = req.path;
  const ip = req.ip;
  const verbose = isE2EVerboseEnabled();
  if (verbose) {
    logger.info("Request start", {
      method,
      url,
      requestId: readRequestId(req),
      ip,
    });
  }
  res.on("finish", () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    const requestId = getRequestId(req);
    const payload = { method, url, statusCode, duration, requestId, ip };
    if (statusCode >= 500) {
      logger.error("Request completed", payload);
    } else if (statusCode >= 400) {
      logger.warn("Request completed", payload);
    } else if (verbose) {
      logger.info("E2E request summary", {
        method,
        url,
        requestId,
        statusCode,
        durationMs: duration,
        ip,
      });
    } else {
      logger.info("Request completed", payload);
    }
    if (duration > SLOW_REQUEST_THRESHOLD_MS) {
      captureEvent(
        res.locals.user?._id?.toString() || "anonymous",
        "slow_request",
        {
          url,
          method,
          duration,
          statusCode,
          requestId,
          ip,
        }
      );
    }
  });
  next();
}
