const DEFAULT_MAX_UPLOAD_FILE_SIZE = 10 * 1024 * 1024;

export interface UploadPolicyInput {
  fileName: string;
  contentType: string;
  fileSize?: number;
  maxFileSize?: number;
}

export function assertUploadPolicy(input: UploadPolicyInput): {
  fileName: string;
  contentType: string;
  maxFileSizeBytes: number;
} {
  const { fileName, contentType, maxFileSize } = input;

  return {
    fileName,
    contentType,
    maxFileSizeBytes:
      typeof maxFileSize === "number"
        ? maxFileSize
        : DEFAULT_MAX_UPLOAD_FILE_SIZE,
  };
}
