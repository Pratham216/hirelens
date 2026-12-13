import { findJobApplicationsByIds } from "@queries/job-application.queries";
import { queueBackgroundJobForApplication } from "../../services/grading/cv-grading-enrichment-queue.util";
import { finishGrading } from "../../services/progress/stage-reporter.service";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import type { CVGradingLike } from "../../types/openai-services-cv-grading-like.type";
import { redisCancelStore } from "../../utils/cancellation.redis";
import { resolveBulkUploadApplications } from "./resolve-bulk-upload-applications.util";

export async function handleEmptyBatchResult(options: {
  taskId: string;
  userId: string;
  jobId: string;
  processedCount: number;
  totalCount: number;
  failureCount: number;
}): Promise<boolean> {
  const { taskId, userId, jobId, processedCount, totalCount, failureCount } =
    options;
  if (processedCount > 0 || totalCount === 0) {
    return false;
  }
  const wasCancelled = await redisCancelStore.isCancelled(taskId);
  if (wasCancelled) {
    await finishGrading(userId, taskId, jobId, {
      ok: false,
      error: "Cancelled by user",
    });
    return true;
  }

  await finishGrading(userId, taskId, jobId, {
    ok: false,
    error: `${failureCount}/${totalCount} candidates failed grading`,
  });
  return true;
}

export async function getOrCreateJobApplications(
  taskId: string,
  isImport: boolean | undefined,
  applicationIds: string[] | undefined,
  isBulkUpload: boolean,
  contentArray: Record<string, unknown>[],
  fileUrl: unknown[],
  job_id: string,
  stage: unknown,
  sourcedFrom: unknown
): Promise<JobAppDoc[]> {
  if (isImport && applicationIds && Array.isArray(applicationIds)) {
    const rawApps = await findJobApplicationsByIds(applicationIds);
    const appMap = new Map(rawApps.map((app) => [app._id.toString(), app]));

    const ordered = applicationIds.map((id) => appMap.get(id));
    const found: JobAppDoc[] = [];
    for (const app of ordered) {
      if (app !== undefined) {
        found.push(app);
      }
    }
    return found;
  }
  if (isBulkUpload) {
    return resolveBulkUploadApplications({
      taskId,
      contentArray,
      fileUrl,
      jobId: job_id,
      stage,
      sourcedFrom,
    });
  }
  return [];
}

interface QueueSecondaryBackgroundJobsOptions {
  processedApplications: JobAppDoc[];
  typedResponses: CVGradingLike[];
  technicalSkillArray: string[][];
  contentArray: Record<string, unknown>[];
  fileUrl: unknown[];
  jdGrading: unknown;
  isBulkUpload: boolean;
  req: { user?: { _id: unknown } };
}

export async function queueSecondaryBackgroundJobs(
  options: QueueSecondaryBackgroundJobsOptions
): Promise<boolean> {
  const {
    processedApplications,
    typedResponses,
    technicalSkillArray,
    contentArray,
    fileUrl,
    jdGrading,
    isBulkUpload,
    req,
  } = options;

  await Promise.all(
    processedApplications.map((application, index) =>
      queueBackgroundJobForApplication({
        application: application as JobAppDoc,
        index,
        response: typedResponses[index],
        technicalSkillArray,
        contentArray,
        fileUrl,
        jdGrading,
        isBulkUpload,
        req,
      })
    )
  );
  return true;
}
