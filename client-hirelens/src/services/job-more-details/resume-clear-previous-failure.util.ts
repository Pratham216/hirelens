import type React from "react";
import type { UploadCvResponses } from "@/types/job";

export function clearPreviousFailure(
  fileName: string,
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>
): void {
  setUploadCvResponses((prev) => {
    const updated = { ...prev };
    const existing = updated[fileName];
    if (existing && existing.success === false) {
      delete updated[fileName];
    }
    return updated;
  });
}
