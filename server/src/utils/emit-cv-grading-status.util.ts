import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import { emitProcessingEvent } from "./emit-to-room.util";

export function emitCvGradingStatus(params: {
  status: "progress" | "completed" | "failed";
  userId: string;
  taskId: string;
  jobId: string;
  percent?: number;
  result?: unknown;
  error?: string;
}): void {
  const { status, userId, taskId, jobId, percent, result, error } = params;
  const base = { taskId, userId, jobId };

  if (status === "progress") {
    emitProcessingEvent(REALTIME_EVENTS.PROCESSING_PROGRESS, userId, taskId, {
      ...base,
      status: "processing",
      percent,
      result,
    });
    return;
  }

  if (status === "completed") {
    emitProcessingEvent(REALTIME_EVENTS.PROCESSING_COMPLETED, userId, taskId, {
      ...base,
      result,
    });
    return;
  }

  emitProcessingEvent(REALTIME_EVENTS.PROCESSING_FAILED, userId, taskId, {
    ...base,
    error: error ?? "CV grading failed",
  });
}
