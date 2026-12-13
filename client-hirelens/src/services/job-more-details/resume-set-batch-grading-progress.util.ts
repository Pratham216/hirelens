import type React from "react";
import type { GradingProgressMap } from "@/types/job";

export function setBatchGradingProgress(
  batch: File[],
  progress: number,
  setGradingProgressMap: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >
): void {
  setGradingProgressMap((prev) => {
    const next = { ...prev };
    for (const file of batch) {
      next[file.name] = {
        ...next[file.name],
        progress,
        done: progress === 100,
        intervalId: null,
      };
    }
    return next;
  });
}
