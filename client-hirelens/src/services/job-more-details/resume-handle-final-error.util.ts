import type React from "react";
import { captureError } from "@/services/analytics";
import type { UploadCvResponses, UploadProgress } from "@/types/job";

export function handleFinalError(options: {
  file: File;
  error: string;
  attempts: number;
  isDuplicate?: boolean;
  silent: boolean;
  onFileOutcome?: (outcome: {
    fileName: string;
    success: boolean;
    message: string;
    dismissFirst: boolean;
    silent: boolean;
  }) => void;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
}): void {
  const {
    file,
    error,
    attempts,
    isDuplicate,
    silent,
    onFileOutcome,
    setUploadCvResponses,
    setUploadProgress,
  } = options;
  setUploadCvResponses((prev) => ({
    ...prev,
    [file.name]: {
      error:
        attempts > 1 ? `${error} (Failed after ${attempts} attempts)` : error,
      success: false,
      retryCount: attempts,
      isDuplicate: isDuplicate === true,
    },
  }));

  setUploadProgress((prev) => ({
    ...prev,
    [file.name]: 0,
  }));

  if (!(silent || isDuplicate)) {
    const errorMsg =
      attempts > 1
        ? `${file.name}: ${error} (Failed after ${attempts} attempts)`
        : `${file.name}: ${error}`;
    onFileOutcome?.({
      fileName: file.name,
      success: false,
      message: errorMsg,
      dismissFirst: false,
      silent,
    });
  }

  captureError(error, {
    method: "handleFinalError",
    fileName: file.name,
    attempts,
  });
}
