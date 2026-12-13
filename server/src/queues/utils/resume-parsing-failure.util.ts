import { REALTIME_EVENTS } from "@hirelens/contracts/realtime-events";
import { markParsingTaskFailed } from "@queries/resume-parsing-task.queries";
import type { Job } from "bullmq";
import type { ResumeParsingJobData } from "../../types/queues-resume-parsing-job-data.type";
import { emitProcessingEvent } from "../../utils/emit-to-room.util";

import {
  hasJobExhaustedAttempts,
  reportWorkerJobFailure,
} from "./queue-reliability.util";

export async function handleResumeParsingWorkerFailure(
  job: Job<ResumeParsingJobData> | undefined,
  err: Error,
  deps: { queueName: string; getWaitingCount: () => Promise<number> }
): Promise<void> {
  const taskId = job?.data.taskId;
  await reportWorkerJobFailure({
    queueName: deps.queueName,
    jobId: job?.id,
    userId: job?.data.userId,
    error: err,
    getWaitingCount: deps.getWaitingCount,
    details: { taskId },
  });

  if (!(job && taskId)) {
    return;
  }
  if (!hasJobExhaustedAttempts(job)) {
    return;
  }
  await markParsingTaskFailed(
    taskId,
    err.message || "Resume parsing job failed"
  );
  const userId = job.data.userId ?? "";
  emitProcessingEvent(REALTIME_EVENTS.PROCESSING_FAILED, userId, taskId, {
    taskId,
    userId,
    error: err.message || "Resume parsing job failed",
  });
}
