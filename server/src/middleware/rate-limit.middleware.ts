import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "../constants/status-codes";
import { isLocalEnv } from "../utils/app-env";
import { logger } from "../utils/logger";
import { RateLimiter } from "../utils/rate-limiter.util";

interface RateLimitOptions {
  windowSeconds: number;

  maxRequests: number;

  keyPrefix: string;
}

function createRateLimit(options: RateLimitOptions) {
  const { windowSeconds, maxRequests, keyPrefix } = options;
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (isLocalEnv) {
      next();
      return;
    }
    const key = `${keyPrefix}:${req.ip}`;
    const count = await RateLimiter.recordFailedAttempt(
      key,
      windowSeconds
    ).catch((): null => null);
    if (count !== null && count > maxRequests) {
      const ttl = await RateLimiter.getKeyTtlSeconds(key).catch(
        (): null => null
      );
      if (ttl !== null && ttl !== undefined) {
        res.setHeader("Retry-After", String(ttl));
      }
      logger.warn(
        `[RateLimit] 429 REJECTED ip=${req.ip} route=${req.method} ${req.path} bucket=${keyPrefix} count=${count}/${maxRequests} retryAfterSec=${ttl ?? "?"}`
      );
      res.status(StatusCodes.TOO_MANY_REQUESTS).json({
        error: {
          message: "Too many requests",
          code: "RATE_LIMITED",
        },
      });
      return;
    }
    next();
  };
}

export const authRateLimit = createRateLimit({
  windowSeconds: 15 * 60,
  maxRequests: 100,
  keyPrefix: "rate_limit:route:auth",
});

export const publicUploadRateLimit = createRateLimit({
  windowSeconds: 60 * 60,
  maxRequests: 300,
  keyPrefix: "rate_limit:route:public-upload",
});

export const publicPollRateLimit = createRateLimit({
  windowSeconds: 60 * 60,
  maxRequests: 5000,
  keyPrefix: "rate_limit:route:public-poll",
});

export const presignedUrlRateLimit = createRateLimit({
  windowSeconds: 60 * 60,
  maxRequests: 2000,
  keyPrefix: "rate_limit:route:presigned-url",
});

export const resumeShareOpenRateLimit = createRateLimit({
  windowSeconds: 60 * 60,
  maxRequests: 600,
  keyPrefix: "rate_limit:route:resume-share-open",
});
