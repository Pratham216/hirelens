import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { StatusCodes } from "../constants/status-codes";

export function validate<T>(schema: ZodSchema<T>) {
  return validateRequestPart(schema, "body", "Invalid request body");
}

export function validateQuery<T>(schema: ZodSchema<T>) {
  return validateRequestPart(schema, "query", "Invalid query parameters");
}

export function validateParams<T>(schema: ZodSchema<T>) {
  return validateRequestPart(schema, "params", "Invalid path parameters");
}

function validateRequestPart<T>(
  schema: ZodSchema<T>,
  part: "body" | "query" | "params",
  message: string
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (result.success) {
      Object.defineProperty(req, part, {
        value: result.data,
        writable: true,
        enumerable: true,
        configurable: true,
      });
      next();
      return;
    }
    res.status(StatusCodes.BAD_REQUEST).json({
      error: {
        message,
        code: "VALIDATION_ERROR",
        issues: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    });
  };
}
