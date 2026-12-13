import { isAxiosError } from "@hirelens/api-client/axios-helpers";
import { waitForProcessingTask } from "@hirelens/realtime/wait-for-processing-task";
import { apiClient } from "@/api/client/api-client";
import { captureError } from "@/services/analytics";
import type { UploadCvResponse } from "@/types/job";
import { extractApiErrorMessage } from "@/utils/error/extract";
import { getAxiosErrorInfo } from "@/utils/parse/errors";

export const CANCELLED_PARSE_RESPONSE: UploadCvResponse = {
  error: "Cancelled by user",
  success: false,
};

export async function startAsyncParsing(
  fileUrl: string,
  parserFlow?: "whitetable" | "pratham"
): Promise<string | null> {
  const response = await apiClient.post<{
    statusCode: number;
    processId: string;
    message: string;
  }>("/onboarding/parsing/async", {
    fileUrl,
    ...(parserFlow ? { parserFlow } : {}),
  });

  if (response.status !== 200) {
    return null;
  }

  const { processId } = response.data;
  return processId;
}

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) {
    return true;
  }
  if (isAxiosError(error) && error.code === "ERR_CANCELED") {
    return true;
  }
  return error instanceof DOMException && error.name === "AbortError";
}

function mapCompletedToResponse(
  result: unknown,
  originalFileUrl: string
): UploadCvResponse {
  const data = result as
    | { data?: unknown; fileUrl?: string }
    | Record<string, unknown>
    | undefined;

  if (data && typeof data === "object" && "data" in data) {
    return {
      cvContent: data.data,
      fileUrl:
        typeof data.fileUrl === "string" ? data.fileUrl : originalFileUrl,
      success: true,
    };
  }

  return {
    cvContent: result,
    fileUrl: originalFileUrl,
    success: true,
  };
}

export async function waitForParseCompletion(
  processId: string,
  originalFileUrl: string,
  signal?: AbortSignal
): Promise<UploadCvResponse> {
  if (signal?.aborted) {
    return CANCELLED_PARSE_RESPONSE;
  }

  return await waitForProcessingTask({
    taskId: processId,
    signal,
    fetchTask: async (taskId) => {
      const response = await apiClient.get<{
        data: {
          status?: string;
          result?: unknown;
          error?: string | null;
        } | null;
      }>(`/onboarding/parsing/${taskId}`, { signal });
      const task = response.data?.data;
      if (!task) {
        return null;
      }
      return {
        state: task.status,
        result: task.result,
        error: task.error ?? null,
      };
    },
  }).then(
    (outcome) => {
      if (outcome.status === "failed") {
        return {
          error: outcome.error || "Parsing failed",
          success: false,
        };
      }

      return mapCompletedToResponse(outcome.result, originalFileUrl);
    },
    (error) => {
      if (isAbortError(error, signal)) {
        return CANCELLED_PARSE_RESPONSE;
      }
      return handleParsingError(error);
    }
  );
}

export function handleParsingError(error: unknown): UploadCvResponse {
  captureError(error, {
    method: "handleParsingError",
    context: "Error parsing resume from S3 URL (Async)",
  });

  let errorMessage = "Please click on 'Retry'";
  const { status } = getAxiosErrorInfo(error);
  if (status === 400) {
    errorMessage = extractApiErrorMessage(error, "Invalid file URL format.");
  } else if (status === 401) {
    errorMessage = "Authentication failed. Please login again.";
  } else if (status === 429) {
    const headers =
      typeof error === "object" && error !== null
        ? (error as { response?: { headers?: Record<string, string> } })
            .response?.headers
        : undefined;
    const raw = headers?.["retry-after"];
    const waitSecs = raw ? Number(raw) : Number.NaN;
    errorMessage =
      Number.isFinite(waitSecs) && waitSecs > 0
        ? `Too many requests right now. Please wait ~${Math.ceil(waitSecs / 5) * 5}s and click 'Retry'.`
        : "Too many requests right now. Please wait a minute and click 'Retry'.";
  }

  return {
    error: errorMessage,
    success: false,
  };
}
