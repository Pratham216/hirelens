import { findGradingTaskForReplay } from "../../queries/cv-grading.queries";

type TrackedJobState =
  | "waiting"
  | "active"
  | "completed"
  | "failed"
  | "delayed"
  | "paused"
  | "stuck"
  | "unknown";

export interface TrackedJobStatus {
  queue: string;
  jobId: string;
  state: TrackedJobState;
  progress: unknown;
  result: unknown;
  error: string | null;
}

const GRADING_STATE_MAP: Record<string, TrackedJobStatus["state"]> = {
  pending: "waiting",
  processing: "active",
  completed: "completed",
  failed: "failed",
};

function readGradingProgress(result: unknown): number | null {
  if (
    result === null ||
    typeof result !== "object" ||
    !("progressMap" in result)
  ) {
    return null;
  }
  const progressMap: unknown = result.progressMap;
  if (!progressMap || typeof progressMap !== "object") {
    return null;
  }
  const entries: unknown[] = Object.values(progressMap);
  if (entries.length === 0) {
    return null;
  }
  const done = entries.filter(
    (entry) =>
      entry !== null &&
      typeof entry === "object" &&
      "done" in entry &&
      entry.done === true
  ).length;
  return Math.round((done / entries.length) * 100);
}

export async function getGradingTaskStatus(
  processId: string
): Promise<TrackedJobStatus | null> {
  const row = await findGradingTaskForReplay(processId);
  if (!row) {
    return null;
  }
  const state =
    typeof row.status === "string"
      ? (GRADING_STATE_MAP[row.status] ?? "unknown")
      : "unknown";
  return {
    queue: "cv-grading",
    jobId: processId,
    state,
    progress: readGradingProgress(row.result),
    result: row.result ?? null,
    error: typeof row.error === "string" ? row.error : null,
  };
}
