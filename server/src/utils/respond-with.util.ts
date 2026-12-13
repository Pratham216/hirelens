import type { Response } from "express";
import type { ZodSchema } from "zod";
import { StatusCodes } from "../constants/status-codes";
import { logger } from "./logger";

export function respondWith<T>(
  res: Response,
  schema: ZodSchema<T>,
  body: unknown,
  statusCode: number = StatusCodes.OK
): void {
  const normalized = JSON.parse(JSON.stringify(body));
  const result = schema.safeParse(normalized);
  if (result.success) {
    res.status(statusCode).json(result.data);
    return;
  }

  const firstIssue = result.error.issues[0];
  logger.error("Response validation failed", {
    path: firstIssue?.path.join(".") || "(root)",
    message: firstIssue?.message,
    issues: result.error.issues.slice(0, 5),
  });

  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    error: {
      message: "Response validation failed",
      code: "RESPONSE_VALIDATION_ERROR",
    },
  });
}
