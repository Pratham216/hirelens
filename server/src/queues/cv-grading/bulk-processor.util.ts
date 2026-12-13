import { processSingleApplication } from "../../services/grading/cv-grading-application.util";
import { gradeOneCandidate } from "../../services/grading/grade-one-candidate.util";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { processWithConcurrency } from "../../utils/batch-processor";
import { logger } from "../../utils/logger";
import { withAbortTimeout } from "../../utils/with-timeout.util";
import {
  CV_GRADING_BATCH_FANOUT,
  CV_GRADING_CANDIDATE_TIMEOUT_MS,
} from "../utils/queue-reliability.util";
import { handleCancellationCheck } from "./cancellation.util";
import {
  removeFailedBulkApplications,
  resolveCandidateErrorMessage,
} from "./failure.util";
import { gradeCandidate } from "./grade-candidate.util";
import type { JobProcessingParams } from "./types";

export async function processBulkOrImportJob(
  params: JobProcessingParams
): Promise<{
  applications: JobAppDoc[];
  failures: Array<{ index: number; error: string }>;
}> {
  const { jobApplications, taskId, isImport } = params;

  if (
    await handleCancellationCheck(taskId, jobApplications, "before concurrency")
  ) {
    return { applications: [], failures: [] };
  }

  logger.info(
    `[Bulk Grading] job START task=${taskId} candidates=${jobApplications.length} fanout=${CV_GRADING_BATCH_FANOUT}`
  );
  const bulkStartEpoch = Date.now();

  const { results, errors } = await processWithConcurrency(
    jobApplications as JobAppDoc[],
    CV_GRADING_BATCH_FANOUT,
    (application: JobAppDoc, index: number) =>
      withAbortTimeout(
        () => gradeCandidate(params, application, index),
        CV_GRADING_CANDIDATE_TIMEOUT_MS,
        `Candidate ${index + 1} did not finish within ${CV_GRADING_CANDIDATE_TIMEOUT_MS / 60_000} minutes`,
        { label: `task=${taskId} candidate=${index + 1}` }
      )
  );

  logger.info(
    `[Bulk Grading] job DONE task=${taskId} ok=${results.length} failed=${errors.length} durationMs=${Date.now() - bulkStartEpoch}`
  );
  if (errors.length > 0) {
    for (const entry of errors) {
      const err = entry.error as {
        name?: string;
        message?: string;
        status?: number;
        code?: string | number;
        response?: { status?: number };
      };
      logger.error(
        `[Bulk Grading] candidate FAILED task=${taskId} index=${entry.index} status=${err?.status ?? err?.response?.status ?? "?"} code=${err?.code ?? "?"} name=${err?.name ?? "?"} message=${err?.message ?? String(entry.error)}`
      );
    }
  }

  if (errors.length > 0 && (isImport === true) === false) {
    await removeFailedBulkApplications(errors);
  }

  return {
    applications: results as JobAppDoc[],
    failures: errors.map((entry) => ({
      index: entry.index,
      error: resolveCandidateErrorMessage(entry.error),
    })),
  };
}

export async function processSingleJob(
  params: JobProcessingParams
): Promise<JobAppDoc[]> {
  const {
    job,
    jobApplications,
    contentArray,
    fileUrl,
    jdGrading,
    jobData,
    mockReq,
    technical_skill_array,
    typedResponses,
  } = params;

  const { technicalSkill, response: res } = await gradeOneCandidate({
    content: contentArray[0],
    index: 0,
    jdGrading,
    jobApplications,
    req: mockReq,
    isBulkUpload: false,
    gradingEngine: job.data.gradingEngine,
  });
  technical_skill_array[0] = technicalSkill;

  typedResponses[0] = res;

  return await processSingleApplication({
    req: mockReq,
    job_id: jobData._id.toString(),
    fileUrl,
    typedResponses,

    jobData,
    contentArray,
  });
}
