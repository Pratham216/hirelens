import { extractApiErrorMessage } from "@/utils/error/extract";

export function getAxiosErrorInfo(error: unknown): {
  status?: number;
  message?: string;
} {
  if (typeof error !== "object" || error === null) {
    return { message: String(error) };
  }
  const err = error as {
    response?: { status?: number; data?: unknown };
  };
  const data = err.response?.data;
  return {
    status: err.response?.status,
    message:
      data === undefined || data === null
        ? undefined
        : extractApiErrorMessage(error),
  };
}
