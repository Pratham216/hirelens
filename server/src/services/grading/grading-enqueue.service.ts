import { upsertGradingTaskByDedupKey } from "@queries/cv-grading.queries";
import { cvGradingQueue } from "../../queues/cv-grading.queue-worker";
import { toBullJobId } from "../../queues/utils/bull-job-id.util";
import type { GradingEngine } from "../../types/grading-engine.type";
import { fingerprintHash } from "../../utils/fingerprint-hash.util";

import { normalizeUrlForDedupe } from "../../utils/normalize-url-for-dedupe.util";
import { acquireIdempotentTask } from "../idempotency/idempotent-task.service";

export const GRADING_TASK_STALE_MS = 15 * 60 * 1000;

export function buildGradingDedupKey(
  jobId: string,
  fingerprintSource: unknown
): string {
  const hash = fingerprintHash(JSON.stringify(fingerprintSource ?? null));
  return `grade:${jobId}:${hash}`;
}

const normalizeGradingEngine = (
  gradingEngine: unknown
): GradingEngine | undefined =>
  gradingEngine === "gpt" ? gradingEngine : undefined;

const normalizeBulkUploadFlag = (value: unknown): boolean =>
  value === true || value === "true";

export interface AsyncGradingEnqueueInput {
  job_id: string;
  userId: string | undefined;
  isBulkUpload: unknown;
  stage: unknown;
  sourcedFrom: unknown;
  gradingEngine: unknown;
  body: {
    contentArray?: unknown;
    fileUrl?: unknown;
  };
}

export async function enqueueAsyncGrading(
  input: AsyncGradingEnqueueInput
): Promise<{ processId: string }> {
  const dedupKey = buildGradingDedupKey(input.job_id, {
    contentArray: input.body?.contentArray,
    fileUrl: normalizeUrlForDedupe(input.body?.fileUrl),
  });

  const { row } = await acquireIdempotentTask({
    upsert: () =>
      upsertGradingTaskByDedupKey(dedupKey, { jobId: input.job_id }),
    staleMs: GRADING_TASK_STALE_MS,
    dispatch: async (task) => {
      await cvGradingQueue.add(
        "grade-cv",
        {
          taskId: task._id.toString(),
          job_id: input.job_id,
          userId: input.userId,
          isBulkUpload: normalizeBulkUploadFlag(input.isBulkUpload),
          stage: input.stage,
          sourcedFrom: input.sourcedFrom,
          gradingEngine: normalizeGradingEngine(input.gradingEngine),
          body: input.body,
        },
        { jobId: toBullJobId(dedupKey) }
      );
    },
  });

  return { processId: row._id.toString() };
}
