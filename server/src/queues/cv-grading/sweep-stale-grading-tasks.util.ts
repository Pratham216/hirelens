import {
  findGradingTaskForReplay,
  findStaleGradingTaskIds,
} from "@queries/cv-grading.queries";
import { failGradingIfStale } from "../../services/progress/stage-reporter.service";
import { logger } from "../../utils/logger";
import { getEnv } from "../../utils/runtime-config.util";
import {
  CV_GRADING_PENDING_STALE_MS,
  CV_GRADING_PROCESSING_STALE_MS,
  CV_GRADING_SWEEP_INTERVAL_MS,
} from "../utils/queue-reliability.util";

const STALE_TASK_BATCH_SIZE = 50;

const STALE_GRADING_TASK_ERROR =
  "Grading stopped unexpectedly. Please upload the remaining resumes again.";

function buildStaleTaskFilter(now: Date): Record<string, unknown> {
  const processingCutoff = new Date(
    now.getTime() - CV_GRADING_PROCESSING_STALE_MS
  );
  const pendingCutoff = new Date(now.getTime() - CV_GRADING_PENDING_STALE_MS);
  return {
    $or: [
      { status: "processing", heartbeatAt: { $lt: processingCutoff } },
      {
        status: "processing",
        heartbeatAt: { $exists: false },
        updatedAt: { $lt: processingCutoff },
      },
      { status: "pending", createdAt: { $lt: pendingCutoff } },
    ],
  };
}

async function failStaleTask(
  taskId: string,
  staleFilter: Record<string, unknown>
): Promise<boolean> {
  const task = await findGradingTaskForReplay(taskId);
  return failGradingIfStale(
    taskId,
    task?.jobId.toString() ?? "",
    STALE_GRADING_TASK_ERROR,
    staleFilter
  );
}

async function sweepStaleGradingTasks(now: Date = new Date()): Promise<number> {
  const staleFilter = buildStaleTaskFilter(now);
  const taskIds = await findStaleGradingTaskIds(
    staleFilter,
    STALE_TASK_BATCH_SIZE
  );
  let failedCount = 0;
  for (const taskId of taskIds) {
    if (await failStaleTask(taskId, staleFilter)) {
      failedCount += 1;
    }
  }
  if (failedCount > 0) {
    logger.warn(
      `[Queue Worker] Marked ${failedCount} stuck grading task(s) as failed`
    );
  }
  return failedCount;
}

export function startStaleGradingTaskSweeper(): void {
  if (getEnv("NODE_ENV") === "test") {
    return;
  }
  const timer = setInterval(() => {
    sweepStaleGradingTasks().then(
      () => undefined,
      (error: unknown) => {
        logger.error("[Queue Worker] Stale grading task sweep failed:", error);
      }
    );
  }, CV_GRADING_SWEEP_INTERVAL_MS);
  timer.unref();
}
