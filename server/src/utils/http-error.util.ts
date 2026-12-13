import { StatusCodes } from "../constants/status-codes";

export class HttpError extends Error {
  readonly statusCode: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    code?: string,
    details?: unknown
  ) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    if (code !== undefined) {
      this.code = code;
    }
    if (details !== undefined) {
      this.details = details;
    }
  }
}

type StatusCodeValue = (typeof StatusCodes)[keyof typeof StatusCodes];

export function httpError(
  message: string,
  statusCode: StatusCodeValue,
  code?: string,
  details?: unknown
): HttpError {
  return new HttpError(message, statusCode, code, details);
}

export function unauthorized(message: string, code?: string): HttpError {
  return new HttpError(message, StatusCodes.UNAUTHORIZED, code);
}
