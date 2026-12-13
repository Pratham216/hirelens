interface ErrorBody {
  message?: unknown;
  error?: unknown;
}

interface ErrorResponse {
  response?: { data?: unknown };
}

function asBody(value: unknown): ErrorBody | null {
  if (typeof value === "object" && value !== null) {
    return value as ErrorBody;
  }
  return null;
}

function textOf(value: unknown): string | null {
  if (typeof value === "string" && value) {
    return value;
  }
  return null;
}

function messageFromData(data: unknown): string | null {
  const body = asBody(data);
  if (body === null) {
    return null;
  }
  const direct = textOf(body.message);
  if (direct !== null) {
    return direct;
  }
  const nested = asBody(body.error);
  return nested === null ? null : textOf(nested.message);
}

export function extractApiErrorMessage(
  error: unknown,
  fallback = "An error occurred. Please try again."
): string {
  const record = asBody(error);
  if (record !== null) {
    const data = (record as ErrorResponse).response?.data;
    if (typeof data === "string" && data) {
      return data;
    }
    const message = messageFromData(data);
    if (message !== null) {
      return message;
    }
    if (data !== undefined) {
      return fallback;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
