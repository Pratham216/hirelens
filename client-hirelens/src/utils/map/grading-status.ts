import { isAxiosError } from "@hirelens/api-client/axios-helpers";
import type { ImportGradingProgress } from "@/hooks/flow/import-grading-cancel";
export function getGradingTitle(
  isGrading: boolean,
  gradingSucceeded: boolean
): string {
  if (isGrading) {
    return "AI Grading in Progress";
  }
  if (gradingSucceeded) {
    return "Grading Complete";
  }
  return "Cancelling...";
}

export function getGradingStatusLabel(params: {
  isGrading: boolean;
  gradingSucceeded: boolean;
  totalGraded: number;
  importCount: number;
  elapsedTime: string;
}): string {
  const { isGrading, gradingSucceeded, totalGraded, importCount, elapsedTime } =
    params;
  if (isGrading) {
    const timePart = elapsedTime ? ` (${elapsedTime})` : "";
    return `${totalGraded} / ${importCount} Grading candidates...${timePart}`;
  }
  if (gradingSucceeded) {
    return `${totalGraded} / ${importCount} Graded successfully`;
  }
  return "Cancelling import...";
}

export function isGradingAbortError(error: unknown): boolean {
  if (!isAxiosError(error)) {
    return false;
  }
  return error.code === "ERR_CANCELED" || error.name === "CanceledError";
}

export function mergeImportGradingProgressMap(
  prev: Record<string, ImportGradingProgress>,
  progressMap: Record<string, { progress: number; done: boolean }>
): {
  nextMap: Record<string, ImportGradingProgress>;
  gradedCount: number;
} {
  const nextMap = { ...prev };

  for (const key of Object.keys(progressMap)) {
    const serverVal = progressMap[key];
    if (!serverVal) {
      continue;
    }
    const localVal = nextMap[key];
    if (serverVal.done) {
      nextMap[key] = { progress: 100, done: true };
    } else if (!localVal || serverVal.progress > localVal.progress) {
      nextMap[key] = {
        progress: serverVal.progress,
        done: false,
      };
    }
  }

  const gradedCount = Object.values(nextMap).filter(
    (entry) => entry.done
  ).length;

  return { nextMap, gradedCount };
}
