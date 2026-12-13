import type { Job } from "bullmq";
import { finishGrading } from "../services/progress/stage-reporter.service";

import { handleCvGradingJob } from "./cv-grading/job-handler.util";
import { startStaleGradingTaskSweeper } from "./cv-grading/sweep-stale-grading-tasks.util";
import {
  defineQueue,
  defineWorker,
  reportQueueFailure,
} from "./utils/define-queue.util";
import {
  CV_GRADING_LOCK_DURATION_MS,
  CV_GRADING_WORKER_CONCURRENCY,
  hasJobExhaustedAttempts,
} from "./utils/queue-reliability.util";
import { runTrackedJob } from "./utils/tracked-job.util";

const CV_GRADING_QUEUE_NAME = "cv-grading-async-queue";

import type { CVGradingJobData } from "./cv-grading/types";

export const cvGradingQueue = defineQueue<CVGradingJobData>(
  CV_GRADING_QUEUE_NAME
);

async function handleGradingWorkerFailure(
  job: Job<CVGradingJobData> | undefined,
  err: Error
): Promise<void> {
  const taskId = job?.data.taskId;
  await reportQueueFailure(cvGradingQueue, CV_GRADING_QUEUE_NAME, job, err, {
    taskId,
  });

  if (!(job && taskId)) {
    return;
  }
  if (!hasJobExhaustedAttempts(job)) {
    return;
  }
  await finishGrading(job.data.userId ?? "", taskId, job.data.job_id, {
    ok: false,
    error: err.message || "Grading job failed",
  });
}

const cvGradingWorker = defineWorker<CVGradingJobData>(
  CV_GRADING_QUEUE_NAME,
  (job) =>
    runTrackedJob(job, {
      userId: job.data.userId ?? "",
      taskId: job.data.taskId || String(job.id ?? ""),
      jobIdLabel: `cv-grading job ${job.data.taskId}`,
      run: () => handleCvGradingJob(job),
    }),
  {
    concurrency: CV_GRADING_WORKER_CONCURRENCY,
    lockDuration: CV_GRADING_LOCK_DURATION_MS,
  }
);

cvGradingWorker.on("failed", (job, err) =>
  handleGradingWorkerFailure(job, err)
);

startStaleGradingTaskSweeper();
