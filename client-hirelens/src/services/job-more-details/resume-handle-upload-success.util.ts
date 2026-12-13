import type React from "react";
import type { UploadCvResponses, UploadProgress } from "@/types/job";

export function handleUploadSuccess(options: {
  file: File;
  response: UploadCvResponses[string];
  attempt: number;
  silent: boolean;
  onFileOutcome?: (outcome: {
    fileName: string;
    success: boolean;
    message: string;
    dismissFirst: boolean;
    silent: boolean;
  }) => void;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
  targetProgress?: number;
}): void {
  const {
    file,
    response,
    silent,
    onFileOutcome,
    setUploadProgress,
    setUploadCvResponses,
    targetProgress = 100,
  } = options;
  setUploadProgress((prev) => ({ ...prev, [file.name]: targetProgress }));
  setUploadCvResponses((prev) => ({ ...prev, [file.name]: response }));

  onFileOutcome?.({
    fileName: file.name,
    success: true,
    message: `${file.name} skills analyzed successfully!`,
    dismissFirst: true,
    silent,
  });

  if (targetProgress === 100) {
    setTimeout(() => {
      setUploadProgress((prev) => ({ ...prev, [file.name]: 0 }));
    }, 2000);
  }
}
