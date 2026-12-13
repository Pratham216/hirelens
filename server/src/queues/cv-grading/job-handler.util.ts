import { touchGradingTaskHeartbeat } from "@queries/cv-grading.queries";
import { findJobDocById } from "@queries/job-description.queries";
import { type Job, UnrecoverableError } from "bullmq";
import { StatusCodes } from "../../constants/status-codes";
import {
  cancelGrading,
  finishGrading,
  startGrading,
} from "../../services/progress/stage-reporter.service";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import type { CVGradingLike } from "../../types/openai-services-cv-grading-like.type";
import { parseGradingRequestBody } from "../../utils/cv-grading-parse-body.util";
import { withHeartbeat } from "../utils/heartbeat.util";
import { CV_GRADING_HEARTBEAT_INTERVAL_MS } from "../utils/queue-reliability.util";

import {
  processBulkOrImportJob,
  processSingleJob,
} from "./bulk-processor.util";
import { handleCancellationCheck } from "./cancellation.util";
import { rejectGradingAttempt } from "./failure.util";
import {
  getOrCreateJobApplications,
  handleEmptyBatchResult,
  queueSecondaryBackgroundJobs,
} from "./intake.util";
import type { CVGradingJobData, JobProcessingParams } from "./types";

export async function handleCvGradingJob(
  job: Job<CVGradingJobData>
): Promise<boolean> {
  const {
    taskId,
    job_id,
    userId = "",
    isBulkUpload,
    isImport,
    applicationIds,
    stage,
    sourcedFrom,
    body,
  } = job.data;
  const mockReq: JobProcessingParams["mockReq"] = {
    user: userId ? { _id: userId } : undefined,
    params: { job_id },
  };

  const runGrading = async (): Promise<boolean> => {
    await startGrading(userId, taskId, job_id);

    const jobData = await findJobDocById(job_id);
    if (!jobData) {
      return Promise.reject(new UnrecoverableError("Job data not found"));
    }

    const { contentArray, fileUrl } = parseGradingRequestBody(body);
    const jdGrading = jobData.jdGrading;

    const jobApplications = await getOrCreateJobApplications(
      taskId,
      isImport,
      applicationIds,
      isBulkUpload,
      contentArray,
      fileUrl,
      job_id,
      stage,
      sourcedFrom
    );

    const technical_skill_array: string[][] = [];

    if (
      await handleCancellationCheck(
        taskId,
        jobApplications,
        "before OpenAI calls"
      )
    ) {
      cancelGrading(userId, taskId, job_id, "Cancelled by user");
      return false;
    }

    const typedResponses: CVGradingLike[] = [];
    const screeningScoreArray: number[] = [];
    let processedApplications: JobAppDoc[] = [];
    let gradingFailures: Array<{ index: number; error: string }> = [];

    const processingParams: JobProcessingParams = {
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
    };

    if (isBulkUpload || isImport) {
      const batchResult = await processBulkOrImportJob(processingParams);
      processedApplications = batchResult.applications;
      gradingFailures = batchResult.failures;
      const shouldStop = await handleEmptyBatchResult({
        taskId,
        userId,
        jobId: job_id,
        processedCount: processedApplications.length,
        totalCount: jobApplications.length,
        failureCount: gradingFailures.length,
      });
      if (shouldStop) {
        return false;
      }
    } else {
      processedApplications = await processSingleJob(processingParams);
    }

    if (
      await handleCancellationCheck(taskId, jobApplications, "after processing")
    ) {
      cancelGrading(userId, taskId, job_id, "Cancelled by user");
      return false;
    }

    const successResult = {
      statusCode: StatusCodes.OK,
      message: "CVs graded successfully",
      data: {
        cvGrading: typedResponses[0] ?? {},
        jobApplicationId:
          processedApplications[0]?._id?.toString() ||
          jobApplications[0]?._id?.toString() ||
          null,
      },
      results: typedResponses.map((response, index) => {
        (response as CVGradingLike & { marks?: number }).marks =
          screeningScoreArray[index];
        return response;
      }),

      totalCount: jobApplications.length,
      failedCount: gradingFailures.length,
      failures: gradingFailures,
    };

    await finishGrading(userId, taskId, job_id, {
      ok: true,
      result: successResult,
    });

    await queueSecondaryBackgroundJobs({
      processedApplications,
      typedResponses,
      technicalSkillArray: technical_skill_array,
      contentArray,
      fileUrl,
      jdGrading,
      isBulkUpload,
      req: mockReq,
    });
    return true;
  };

  const settled = await withHeartbeat(
    runGrading,
    () => touchGradingTaskHeartbeat(taskId),
    CV_GRADING_HEARTBEAT_INTERVAL_MS
  ).then(
    () => ({ ok: true as const }),
    (error: unknown) => ({ ok: false as const, error })
  );
  if (settled.ok) {
    return true;
  }

  return rejectGradingAttempt(job, settled.error);
}
