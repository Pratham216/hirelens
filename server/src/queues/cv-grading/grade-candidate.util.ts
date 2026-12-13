import { markImportCandidateGraded } from "@queries/cv-grading.queries";
import { updateBulkApplicationData } from "../../services/grading/cv-grading-application-update.util";
import { processApplicationInBatch } from "../../services/grading/cv-grading-queue.util";
import { gradeOneCandidate } from "../../services/grading/grade-one-candidate.util";
import { reportGradingProgress } from "../../services/progress/stage-reporter.service";
import type {
  CVGradingResponseData,
  JobAppDoc,
} from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { redisCancelStore } from "../../utils/cancellation.redis";
import { logger } from "../../utils/logger";
import { withAbortTimeout } from "../../utils/with-timeout.util";
import {
  CV_GRADING_ATTEMPT_TIMEOUT_MS,
  runWithRetry,
} from "../utils/queue-reliability.util";
import type { JobProcessingParams } from "./types";

export async function gradeCandidate(
  params: JobProcessingParams,
  application: JobAppDoc,
  index: number
): Promise<JobAppDoc> {
  const {
    job,
    jobApplications,
    contentArray,
    fileUrl,
    jdGrading,
    jobData,
    mockReq,
    taskId,
    isImport,
    technical_skill_array,
    typedResponses,
    screeningScoreArray,
  } = params;
  const isCancelled = await redisCancelStore.isCancelled(taskId);
  if (isCancelled) {
    return application;
  }
  const candidateLabel = `task=${taskId} candidate=${index + 1}/${jobApplications.length} app=${application._id?.toString() ?? "?"}`;
  logger.info(`[Bulk Grading] candidate START ${candidateLabel}`);

  const {
    technicalSkill,
    response: res,
    durationMs,
  } = await runWithRetry(
    (attempt) =>
      withAbortTimeout(
        (signal) =>
          gradeOneCandidate({
            content: contentArray[index],
            index,
            jdGrading,
            jobApplications,
            req: mockReq,
            isBulkUpload: true,
            gradingEngine: job.data.gradingEngine,
            signal,
          }),
        CV_GRADING_ATTEMPT_TIMEOUT_MS,
        `Grading candidate ${index + 1} timed out after ${CV_GRADING_ATTEMPT_TIMEOUT_MS / 1000}s`,
        { label: `${candidateLabel} attempt=${attempt}` }
      ),
    { maxAttempts: 2, baseDelayMs: 500, label: candidateLabel }
  );
  logger.info(
    `[Bulk Grading] candidate OK ${candidateLabel} durationMs=${durationMs}`
  );
  technical_skill_array[index] = technicalSkill;

  typedResponses[index] = res;

  await updateBulkApplicationData(
    application,
    res as CVGradingResponseData,
    contentArray[index]
  );

  const resApp = await processApplicationInBatch({
    application,
    index,
    typedResponses,
    technicalSkillArray: technical_skill_array,
    contentArray,
    fileUrl,
    jobData,
    jdGrading,
    isBulkUpload: true,
    req: mockReq,
    screeningScoreArray,
    gradingDurationMs: durationMs,
  });

  if (isImport && taskId) {
    const appId = application._id.toString();
    await markImportCandidateGraded(taskId, appId).then(() => {
      reportGradingProgress(job.data.userId ?? "", taskId, job.data.job_id, {
        progressMap: { [appId]: { progress: 100, done: true } },
      });
    });
  }

  return resApp;
}
