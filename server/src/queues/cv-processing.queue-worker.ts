import { failBackgroundCvProcessingClaim } from "@queries/job-application.queries";
import type { Job } from "bullmq";
import { CV_PROCESSING_QUEUE_NAME } from "../constants/queues.constants";
import {
  finishBackgroundCvProcessing,
  queueBackgroundCVProcessing,
} from "../services/openai/queue-background-cv-processing.service";
import { markApplicationAsFailed } from "../services/openai/utils/background-cv-processing-lifecycle.util";
import type { CVProcessingJobData } from "../types/queues-cv-processing.types";

import {
  defineQueue,
  defineWorker,
  reportQueueFailure,
} from "./utils/define-queue.util";
import { CV_PROCESSING_WORKER_CONCURRENCY } from "./utils/queue-reliability.util";
import { runTrackedJob } from "./utils/tracked-job.util";

export const cvQueue = defineQueue<CVProcessingJobData>(CV_PROCESSING_QUEUE_NAME);


const cvProcessingWorker = defineWorker<CVProcessingJobData>(
  CV_PROCESSING_QUEUE_NAME,
  (job: Job<CVProcessingJobData>) => {
    const {
      JDGrading,
      finalCVGrading,
      job_application_id,
      technical_skill,
      _isBulkUpload,
      isCreateInterviewByJDandCV,
      _cvContent,
      userId,
      jdUrl,
      cvUrl,
    } = job.data as CVProcessingJobData;

    return runTrackedJob(job, {
      userId: userId || "",
      taskId: String(job.id ?? job_application_id),
      jobIdLabel: `cv-processing job for application ${job_application_id}`,
      run: async () => {
        const { ownerToken, outcome, jobId } =
          await queueBackgroundCVProcessing({
            JDGrading,
            finalCVGrading,
            job_application_id,
            technical_skill,
            _isBulkUpload,
            isCreateInterviewByJDandCV,
            _cvContent,
            userId,
            jdUrl,
            cvUrl,
          });
        if (outcome !== "processed") {
          return;
        }
        const settled = await (async () => {
          await finishBackgroundCvProcessing({
            job_application_id,
            ownerToken,
            userId,
            jobId,
          });
        })().then(
          () => ({ ok: true as const }),
          (error: unknown) => ({ ok: false as const, error })
        );
        if (!settled.ok) {
          await failBackgroundCvProcessingClaim(job_application_id, ownerToken);
          await markApplicationAsFailed(
            job_application_id,
            settled.error,
            userId
          );
          return Promise.reject(settled.error);
        }
      },
    });
  },
  {
    concurrency: CV_PROCESSING_WORKER_CONCURRENCY,
  }
);

cvProcessingWorker.on("failed", (job, err) => {
  const job_application_id = (job?.data as CVProcessingJobData | undefined)
    ?.job_application_id;
  return reportQueueFailure(cvQueue, CV_PROCESSING_QUEUE_NAME, job, err, {
    job_application_id,
  });
});
