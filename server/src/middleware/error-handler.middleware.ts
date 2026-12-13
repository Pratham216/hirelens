import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "../constants/status-codes";
import { isDeployedEnv } from "../utils/app-env";
import { getErrorMessage } from "../utils/error-handler";
import { logger } from "../utils/logger";
import { captureException } from "../utils/posthog";
import { RequestAbortedError } from "../utils/request-abort.util";

const TOKEN_ERROR_NAMES = new Set([
  "TokenExpiredError",
  "JsonWebTokenError",
  "NotBeforeError",
]);

const NOT_FOUND_ERROR_NAMES = new Set(["DocumentNotFoundError", "CastError"]);

interface ErrorPreset {
  statusCode: number;
  message: string;
  code: string;
}

function presetForName(name: string | undefined): ErrorPreset | undefined {
  if (name === undefined) {
    return undefined;
  }
  if (TOKEN_ERROR_NAMES.has(name)) {
    return {
      statusCode: StatusCodes.UNAUTHORIZED,
      message: "Invalid or expired token",
      code: "UNAUTHORIZED",
    };
  }
  if (NOT_FOUND_ERROR_NAMES.has(name)) {
    return {
      statusCode: StatusCodes.NOT_FOUND,
      message: "Resource not found",
      code: "NOT_FOUND",
    };
  }
  return undefined;
}

function readField(err: unknown, field: string): unknown {
  if (typeof err === "object" && err !== null && field in err) {
    return (err as Record<string, unknown>)[field];
  }
  return undefined;
}

function resolveStatusCode(
  err: unknown,
  preset: ErrorPreset | undefined
): number {
  if (preset) {
    return preset.statusCode;
  }
  const raw = readField(err, "statusCode");
  return typeof raw === "number" ? raw : StatusCodes.INTERNAL_SERVER_ERROR;
}

function resolveCode(
  err: unknown,
  preset: ErrorPreset | undefined
): string | undefined {
  if (preset) {
    return preset.code;
  }
  const raw = readField(err, "code");
  return typeof raw === "string" ? raw : undefined;
}

function resolveMessage(err: unknown, preset: ErrorPreset | undefined): string {
  if (preset) {
    return preset.message;
  }
  return getErrorMessage(err);
}

export const errorHandlerMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof RequestAbortedError) {
    return;
  }

  const preset = presetForName(err instanceof Error ? err.name : undefined);
  const statusCode = resolveStatusCode(err, preset);
  const message = resolveMessage(err, preset);
  const code = resolveCode(err, preset);
  const details = readField(err, "details");
  const stack = err instanceof Error ? err.stack : undefined;
  const userId = res.locals.user?._id?.toString() ?? null;
  const holder = req as Request & { requestId?: string };
  const rawRequestId = holder.requestId;
  const requestId =
    typeof rawRequestId === "string" && rawRequestId.length > 0
      ? rawRequestId
      : undefined;

  const logPayload = {
    message,
    url: req.originalUrl || req.url,
    method: req.method,
    ip: req.ip,
    statusCode,
    userId,
    requestId,
    ...(details !== undefined && { details }),
  };

  if (statusCode >= 500) {
    logger.error("Express error", { ...logPayload, stack });
    captureException(userId, err instanceof Error ? err : new Error(message), {
      path: req.path,
      method: req.method,
      statusCode,
      requestId,
    });
  } else {
    logger.warn("Express error", logPayload);
  }

  res.status(statusCode).json({
    error: {
      message,
      ...(code !== undefined && { code }),
      ...(details !== undefined && { details }),
      ...(!isDeployedEnv && { stack }),
    },
  });
};
