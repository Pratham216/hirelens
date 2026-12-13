import type { NextFunction, Request, Response } from "express";

const SUSPICIOUS_KEY_REGEX = /(?:^\$|\.)/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      value[i] = sanitizeValue(value[i]);
    }
    return value;
  }
  if (!isPlainObject(value)) {
    return value;
  }
  for (const key of Object.keys(value)) {
    if (SUSPICIOUS_KEY_REGEX.test(key)) {
      delete value[key];
    } else {
      value[key] = sanitizeValue(value[key]);
    }
  }
  return value;
}

export function mongoSanitize(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  sanitizeValue(req.body);
  sanitizeValue(req.query);
  sanitizeValue(req.params);
  next();
}
