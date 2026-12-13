import type { FileConversionJobData } from "../types/queues-file-conversion-job-data.type";

import { processFileConversionJob } from "./file-conversion/file-conversion-processor.util";
import { defineQueue, defineWorker } from "./utils/define-queue.util";

const FILE_CONVERSION_QUEUE_NAME = "file-conversion-queue";

export const fileConversionQueue = defineQueue<FileConversionJobData>(
  FILE_CONVERSION_QUEUE_NAME
);

defineWorker<FileConversionJobData>(
  FILE_CONVERSION_QUEUE_NAME,
  processFileConversionJob,
  {
    concurrency: 2,
    lockDuration: 10 * 60 * 1000,
  }
);
