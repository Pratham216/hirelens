import type { Response } from "express";
import { StatusCodes } from "../constants/status-codes";
import type { ApiResponse } from "../types/common-response.types";

export function sendSuccess(
  res: Response,
  options: {
    message: string;
    data?: unknown;
    pagination?: ApiResponse["pagination"];
    statusCode?: number;
  }
): void {
  const statusCode = options.statusCode ?? StatusCodes.OK;
  const body: ApiResponse = {
    message: options.message,
    statusCode,
  };
  if (options.data !== undefined) {
    body.data = options.data;
  }
  if (options.pagination !== undefined) {
    body.pagination = options.pagination;
  }
  res.status(statusCode).json(body);
}
