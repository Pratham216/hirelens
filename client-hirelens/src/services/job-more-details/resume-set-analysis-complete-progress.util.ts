import type React from "react";
import type { GradingProgressMap } from "@/types/job";

export function setAnalysisCompleteProgress(
  fileName: string,
  setGradingProgressMap: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >
): void {
  setGradingProgressMap((prev) => ({
    ...prev,
    [fileName]: {
      ...prev[fileName],
      progress: 50,
      done: false,
      intervalId: null,
    },
  }));
}
