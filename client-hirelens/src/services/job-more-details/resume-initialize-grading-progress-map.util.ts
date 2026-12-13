import type React from "react";
import type { GradingProgressEntry, GradingProgressMap } from "@/types/job";

export function initializeGradingProgressMap(
  uploadedResumes: File[],
  setGradingProgressMap: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >
): void {
  const newProgressMap: Record<string, GradingProgressEntry> = {};
  for (const file of uploadedResumes) {
    newProgressMap[file.name] = {
      progress: 0,
      done: false,
      intervalId: null,
    };
  }
  setGradingProgressMap((prev) => ({
    ...prev,
    ...newProgressMap,
  }));
}
