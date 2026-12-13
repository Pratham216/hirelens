import {
  findGradingTaskProgressMapForCompletion,
  markGradingTaskCompleted,
} from "@queries/cv-grading.queries";

function readPreservedProgressMap(
  taskId: string
): Promise<Record<string, unknown> | undefined> {
  return findGradingTaskProgressMapForCompletion(taskId);
}

export async function completeGradingTask(
  taskId: string,
  successResult: Record<string, unknown>
): Promise<void> {
  const progressMap = await readPreservedProgressMap(taskId);
  await markGradingTaskCompleted(
    taskId,
    progressMap ? { ...successResult, progressMap } : successResult
  );
}
