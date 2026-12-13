import type { Job } from "bullmq";
import { convertUploadToPdf } from "../../services/file-conversion/convert-upload-to-pdf.service";
import type { FileConversionJobData } from "../../types/queues-file-conversion-job-data.type";

import { runTrackedJob } from "../utils/tracked-job.util";

export async function processFileConversionJob(
  job: Job<FileConversionJobData>
): Promise<void> {
  const { fileUrl } = job.data;
  await runTrackedJob(job, {
    userId: "",
    taskId: String(job.id ?? fileUrl),
    jobIdLabel: `file-conversion for ${fileUrl}`,
    run: () => convertUploadToPdf(fileUrl),
  });
}
