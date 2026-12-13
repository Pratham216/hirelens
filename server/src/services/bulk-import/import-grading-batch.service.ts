import { upsertGradingTaskByDedupKey } from "@queries/cv-grading.queries";
import {
  buildGradingDedupKey,
  GRADING_TASK_STALE_MS,
} from "@services/grading/grading-enqueue.service";
import { acquireIdempotentTask } from "@services/idempotency/idempotent-task.service";
import { cvGradingQueue } from "../../queues/cv-grading.queue-worker";
import { toBullJobId } from "../../queues/utils/bull-job-id.util";

export interface ImportBatchCandidate {
  applicationId: string;
  cvContent: unknown;
  fileUrl?: string;
}

export async function enqueueImportGradingBatch(params: {
  targetJobId: string;
  userId: string;
  candidates: ImportBatchCandidate[];
}): Promise<{ processId: string }> {
  const { targetJobId, userId, candidates } = params;

  const dedupKey = buildGradingDedupKey(
    targetJobId,
    candidates.map((c) => c.applicationId).sort()
  );

  const progressMap: Record<string, { progress: number; done: boolean }> = {};
  for (const c of candidates) {
    progressMap[c.applicationId] = { progress: 50, done: false };
  }

  const { row } = await acquireIdempotentTask({
    upsert: () =>
      upsertGradingTaskByDedupKey(dedupKey, {
        jobId: targetJobId,
        result: { progressMap },
      }),
    staleMs: GRADING_TASK_STALE_MS,
    dispatch: async (task) => {
      await cvGradingQueue.add(
        "grade-cv",
        {
          taskId: task._id.toString(),
          job_id: targetJobId,
          userId,
          isBulkUpload: true,
          isImport: true,
          applicationIds: candidates.map((c) => c.applicationId),
          stage: undefined,
          body: {
            contentArray: candidates.map((c) => c.cvContent),
            fileUrl: candidates.map((c) => c.fileUrl || null),
          },
        },
        { jobId: toBullJobId(dedupKey) }
      );
    },
  });

  return { processId: row._id.toString() };
}
