import { sweepStaleTempResumeFiles } from "@services/aws-s3/download-resume-to-temp-file.util";
import { connect } from "./utils/connect.util";

import "./queues/cv-processing.queue-worker";
import "./queues/cv-grading.queue-worker";
import "./queues/file-conversion.queue-worker";
import "./queues/resume-parsing.queue-worker";

export const initializeApp = async (): Promise<void> => {
  await connect();

  sweepStaleTempResumeFiles();
};
