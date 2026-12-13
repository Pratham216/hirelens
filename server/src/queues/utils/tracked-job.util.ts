import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import type { Job } from "bullmq";
import { emitProcessingEvent } from "../../utils/emit-to-room.util";

export interface TrackedJobHandlers<T> {
  userId: string;
  taskId: string;
  jobIdLabel: string;
  run: () => Promise<T>;
  onCompleted?: (result: T) => Record<string, unknown>;
}

export function runTrackedJob<T>(
  _job: Job,
  handlers: TrackedJobHandlers<T>
): Promise<T> {
  const { userId, taskId, run, onCompleted } = handlers;
  emitProcessingEvent(REALTIME_EVENTS.PROCESSING_PROGRESS, userId, taskId, {
    status: "processing",
  });

  return run().then(
    (result) => {
      const completedPayload = onCompleted?.(result) ?? {};
      emitProcessingEvent(
        REALTIME_EVENTS.PROCESSING_COMPLETED,
        userId,
        taskId,
        completedPayload
      );
      return result;
    },
    (error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown error";
      emitProcessingEvent(REALTIME_EVENTS.PROCESSING_FAILED, userId, taskId, {
        error: message,
      });
      return Promise.reject(error);
    }
  );
}
