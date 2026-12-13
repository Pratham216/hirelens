import type { Job } from "bullmq";
import type { ResumeParsingJobData } from "../types/queues-resume-parsing-job-data.type";

import { defineQueue, defineWorker } from "./utils/define-queue.util";
import { RESUME_PARSING_WORKER_CONCURRENCY } from "./utils/queue-reliability.util";
import { handleResumeParsingWorkerFailure } from "./utils/resume-parsing-failure.util";
import { processResumeParsingJob } from "./utils/resume-parsing-processor.util";

const RESUME_PARSING_QUEUE_NAME = "resume-parsing-queue";

export const resumeParsingQueue = defineQueue<ResumeParsingJobData>(
  RESUME_PARSING_QUEUE_NAME
);

const resumeParsingWorker = defineWorker<ResumeParsingJobData>(
  RESUME_PARSING_QUEUE_NAME,
  processResumeParsingJob,
  {
    concurrency: RESUME_PARSING_WORKER_CONCURRENCY,
    lockDuration: 10 * 60 * 1000,
  }
);

const handleFailure = (
  job: Job<ResumeParsingJobData> | undefined,
  err: Error
): Promise<void> =>
  handleResumeParsingWorkerFailure(job, err, {
    queueName: RESUME_PARSING_QUEUE_NAME,
    getWaitingCount: async () => {
      const counts = await resumeParsingQueue.getJobCounts("waiting");
      return counts.waiting;
    },
  });

resumeParsingWorker.on("failed", (job, err) => handleFailure(job, err));
