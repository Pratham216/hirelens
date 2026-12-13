import { randomBytes } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import {
  DEVICE_ID_COOKIE,
  deviceIdCookieOptions,
} from "../utils/cookies-options";

const DEVICE_ID_PATTERN = /^[a-f0-9]{32}$/;

function isValidDeviceId(value: unknown): value is string {
  return typeof value === "string" && DEVICE_ID_PATTERN.test(value);
}

export function deviceIdMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const cookies: Record<string, unknown> = req.cookies ?? {};
  if (!isValidDeviceId(cookies[DEVICE_ID_COOKIE])) {
    const deviceId = randomBytes(16).toString("hex");
    res.cookie(DEVICE_ID_COOKIE, deviceId, deviceIdCookieOptions);
    req.cookies = { ...cookies, [DEVICE_ID_COOKIE]: deviceId };
  }
  next();
}
