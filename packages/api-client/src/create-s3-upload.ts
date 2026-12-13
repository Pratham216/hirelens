import {
  type PresignedUrlResponse as ContractPresignedUrlResponse,
  presignedUrlResponseSchema,
} from "@hirelens/contracts/rest-onboarding";
import type { AxiosInstance } from "axios";
import { bareHttp, isAxiosError } from "./axios-helpers";

export interface PresignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  publicUrl: string;
}

type PresignedUrlApiResponse = ContractPresignedUrlResponse;

export interface UploadToS3Options {
  file: File;
  onProgress?: (progress: number) => void;
  abortSignal?: AbortSignal;
  maxFileSize?: number;
  timeoutMs?: number;
}

export interface CreateS3UploadOptions {
  apiClient: AxiosInstance;

  presignedUrlPath: string;
  onError?: (error: unknown, context: Record<string, unknown>) => void;
}

function looksLikeAxiosError(error: unknown): boolean {
  return (
    isAxiosError(error) ||
    Boolean(
      error &&
        typeof error === "object" &&
        "isAxiosError" in error &&
        (error as { isAxiosError?: boolean }).isAxiosError === true
    )
  );
}

interface AxiosStatusError {
  response?: {
    status?: number;
    data?: {
      message?: string;
      error?: { message?: string; issues?: Array<{ message?: string }> };
    };
  };
  code?: string;
}

const ALLOWED_UPLOAD_CONTENT_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

function contentTypeFromFileName(fileName: string): string | null {
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (extension === "pdf") {
    return "application/pdf";
  }
  if (extension === "doc") {
    return "application/msword";
  }
  if (extension === "docx") {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  if (extension === "png") {
    return "image/png";
  }
  if (extension === "jpg" || extension === "jpeg") {
    return "image/jpeg";
  }
  if (extension === "webp") {
    return "image/webp";
  }
  if (extension === "txt") {
    return "text/plain";
  }
  return null;
}

function resolveUploadContentType(file: File): string {
  const rawType = (file.type || "").trim().toLowerCase();
  if (ALLOWED_UPLOAD_CONTENT_TYPES.has(rawType)) {
    return rawType;
  }
  return contentTypeFromFileName(file.name) || "application/pdf";
}

function asAxiosStatusError(error: unknown): AxiosStatusError | null {
  if (!looksLikeAxiosError(error)) {
    return null;
  }
  return error as AxiosStatusError;
}

function badRequestMessage(error: AxiosStatusError): string {
  const data = error.response?.data;
  const issueMessage = data?.error?.issues?.[0]?.message;
  return (
    data?.error?.message ||
    data?.message ||
    issueMessage ||
    "Invalid request parameters"
  );
}

function throwMappedPresignedError(error: unknown): never {
  const axiosError = asAxiosStatusError(error);
  if (axiosError?.response?.status === 401) {
    throw new Error("Authentication failed. Please login again.");
  }
  if (axiosError?.response?.status === 400) {
    throw new Error(badRequestMessage(axiosError));
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error("Failed to get presigned URL. Please try again.");
}

const DEFAULT_S3_UPLOAD_TIMEOUT_MS = 120_000;

function withErrorCode(error: Error, code: string | undefined): Error {
  if (code) {
    (error as { code?: string }).code = code;
  }
  return error;
}

function throwMappedUploadError(error: unknown): never {
  const axiosError = asAxiosStatusError(error);
  if (axiosError?.code === "ERR_CANCELED") {
    throw withErrorCode(new Error("Upload cancelled"), axiosError.code);
  }
  if (axiosError?.response?.status === 403) {
    throw withErrorCode(
      new Error("Upload URL expired. Please try again."),
      axiosError.code
    );
  }
  if (error instanceof Error) {
    throw withErrorCode(error, axiosError?.code);
  }
  throw new Error("Failed to upload file to S3. Please try again.");
}

export function createS3UploadHandlers(options: CreateS3UploadOptions) {
  const { apiClient, presignedUrlPath, onError } = options;

  async function getPresignedUrl(
    fileName: string,
    contentType: string,
    fileSize?: number,
    maxFileSize?: number
  ): Promise<PresignedUrlResponse> {
    try {
      const response = await apiClient.post<PresignedUrlApiResponse>(
        presignedUrlPath,
        {
          fileName,
          contentType,
          fileSize,
          maxFileSize,
        }
      );

      const parsed = presignedUrlResponseSchema.parse(response.data);

      if (parsed.statusCode !== 200) {
        throw new Error("Failed to get presigned URL");
      }

      return parsed.data;
    } catch (error) {
      onError?.(error, { method: "getPresignedUrl", fileName });
      throwMappedPresignedError(error);
    }
  }

  async function uploadFileToS3(
    uploadOptions: UploadToS3Options
  ): Promise<string> {
    const {
      file,
      onProgress,
      abortSignal,
      maxFileSize,
      timeoutMs = DEFAULT_S3_UPLOAD_TIMEOUT_MS,
    } = uploadOptions;

    try {
      const contentType = resolveUploadContentType(file);
      const { uploadUrl, publicUrl } = await getPresignedUrl(
        file.name,
        contentType,
        file.size,
        maxFileSize
      );

      await bareHttp.put(uploadUrl, file, {
        headers: {
          "Content-Type": contentType,
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          }
        },
        signal: abortSignal,
        timeout: timeoutMs,
      });

      return publicUrl;
    } catch (error) {
      onError?.(error, { method: "uploadFileToS3", fileName: file.name });
      throwMappedUploadError(error);
    }
  }

  return { getPresignedUrl, uploadFileToS3 };
}
