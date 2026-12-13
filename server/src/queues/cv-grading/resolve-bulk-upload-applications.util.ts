import {
  findGradingTaskApplicationIds,
  saveGradingTaskApplicationIds,
} from "@queries/cv-grading.queries";
import { findJobApplicationsByIds } from "@queries/job-application.queries";
import { processBulkUploadApplications } from "../../services/grading/cv-grading-application-input.util";
import type { JobAppDoc } from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { logger } from "../../utils/logger";

interface ResolveBulkUploadApplicationsInput {
  taskId: string;
  contentArray: Record<string, unknown>[];
  fileUrl: unknown[];
  jobId: string;
  stage: unknown;
  sourcedFrom: unknown;
}

async function createAndRemember(
  input: ResolveBulkUploadApplicationsInput
): Promise<JobAppDoc[]> {
  const { taskId, contentArray, fileUrl, jobId, stage, sourcedFrom } = input;
  const created = await processBulkUploadApplications(
    contentArray,
    fileUrl,
    jobId,
    stage,
    sourcedFrom
  );
  await saveGradingTaskApplicationIds(
    taskId,
    created.map((application) => application._id.toString())
  );
  return created;
}

export async function resolveBulkUploadApplications(
  input: ResolveBulkUploadApplicationsInput
): Promise<JobAppDoc[]> {
  const { taskId, contentArray, fileUrl, jobId, stage, sourcedFrom } = input;
  const savedIds = await findGradingTaskApplicationIds(taskId);
  if (savedIds.length !== contentArray.length) {
    return createAndRemember(input);
  }

  const existing = (await findJobApplicationsByIds(savedIds)) as JobAppDoc[];
  const applicationsById = new Map(
    existing.map((application) => [application._id.toString(), application])
  );
  const missingIndexes = savedIds.flatMap((id, index) =>
    applicationsById.has(id) ? [] : [index]
  );

  if (missingIndexes.length > 0) {
    const recreated = await processBulkUploadApplications(
      missingIndexes.map((index) => contentArray[index] ?? {}),
      missingIndexes.map((index) => fileUrl[index]),
      jobId,
      stage,
      sourcedFrom
    );
    missingIndexes.forEach((originalIndex, position) => {
      const application = recreated[position];
      if (!application) {
        return;
      }
      const id = application._id.toString();
      savedIds[originalIndex] = id;
      applicationsById.set(id, application);
    });
    await saveGradingTaskApplicationIds(taskId, savedIds);
  }

  logger.info(
    `[Queue Worker] Reusing ${savedIds.length - missingIndexes.length} bulk application(s) for task ${taskId}, recreated ${missingIndexes.length}`
  );

  return savedIds.flatMap((id) => {
    const application = applicationsById.get(id);
    return application ? [application] : [];
  });
}
