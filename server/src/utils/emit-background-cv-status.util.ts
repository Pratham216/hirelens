import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import { emitProcessingEvent } from "./emit-to-room.util";
import { getErrorMessage } from "./error-handler";

export function emitBackgroundCvStatus(params: {
  status: "progress" | "completed" | "failed";
  userId?: string;
  jobApplicationId: string;
  jobId?: string | null;
  error?: unknown;
}): void {
  const userId = params.userId ?? "";
  const jobId = params.jobId ?? undefined;
  const base = {
    taskId: params.jobApplicationId,
    userId,
    jobId,
  };

  if (params.status === "progress") {
    emitProcessingEvent(
      REALTIME_EVENTS.PROCESSING_PROGRESS,
      userId,
      params.jobApplicationId,
      {
        ...base,
        status: "processing",
      }
    );
    return;
  }

  if (params.status === "completed") {
    emitProcessingEvent(
      REALTIME_EVENTS.PROCESSING_COMPLETED,
      userId,
      params.jobApplicationId,
      {
        ...base,
      }
    );
    return;
  }

  emitProcessingEvent(
    REALTIME_EVENTS.PROCESSING_FAILED,
    userId,
    params.jobApplicationId,
    {
      ...base,
      error: getErrorMessage(params.error) || "Background CV processing failed",
    }
  );
}
