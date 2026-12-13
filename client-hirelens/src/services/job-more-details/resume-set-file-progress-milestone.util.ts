import type React from "react";
import type { GradingProgressMap, UploadProgress } from "@/types/job";

export function setFileProgressMilestone(
  fileName: string,
  progress: number,
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>,
  setGradingProgressMap?: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >
): void {
  setUploadProgress((prev) => ({ ...prev, [fileName]: progress }));
  if (setGradingProgressMap) {
    setGradingProgressMap((prev) => ({
      ...prev,
      [fileName]: { ...prev[fileName], progress, done: false },
    }));
  }
}
