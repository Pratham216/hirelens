import { GradingTask } from "../model/grading-task.model";
import {
  type UpsertedTaskRow,
  upsertTaskByDedupKey,
} from "./cross-model/transactions.queries";

export type UpsertedGradingTask = UpsertedTaskRow;

export function upsertGradingTaskByDedupKey(
  dedupKey: string,
  setOnInsert: Record<string, unknown>
): Promise<UpsertedGradingTask> {
  return upsertTaskByDedupKey("cv-grading", GradingTask, dedupKey, setOnInsert);
}

export async function gradingTaskExists(taskId: string): Promise<boolean> {
  const existing = await GradingTask.exists({ _id: taskId });
  return existing !== null;
}

export async function findGradingTaskIdsByJob(
  jobId: string
): Promise<Array<{ _id: { toString(): string } }>> {
  const tasks = await GradingTask.find({ jobId }, "_id", {
    lean: true,
  });
  return tasks as Array<{ _id: { toString(): string } }>;
}

export async function findActiveGradingTaskIdsByJob(
  jobId: string
): Promise<Array<{ _id: { toString(): string } }>> {
  const tasks = await GradingTask.find(
    { jobId, status: { $in: ["pending", "processing"] } },
    "_id",
    { lean: true }
  );
  return tasks as Array<{ _id: { toString(): string } }>;
}

export interface GradingTaskReplayStatus {
  status: "pending" | "processing" | "completed" | "failed";
  result: unknown;
  error: string | undefined;
  jobId: { toString(): string };
}

export async function findGradingTaskForReplay(
  taskId: string
): Promise<GradingTaskReplayStatus | null> {
  const task = await GradingTask.findById(taskId, "status result error jobId", {
    lean: true,
  }).lean<GradingTaskReplayStatus | null>();
  return task;
}

export function markGradingTaskProcessing(taskId: string) {
  return GradingTask.findByIdAndUpdate(taskId, { status: "processing" });
}

export async function claimGradingTaskFailure(
  taskId: string,
  errorMessage: string,
  extraFilter: Record<string, unknown> = {}
): Promise<boolean> {
  const claimed = await GradingTask.findOneAndUpdate(
    {
      $and: [
        { _id: taskId, status: { $in: ["pending", "processing"] } },
        extraFilter,
      ],
    },
    { $set: { status: "failed", error: errorMessage } },
    { projection: { _id: 1 }, lean: true }
  );
  return claimed !== null;
}

export async function markGradingTaskAwaitingRetry(
  taskId: string
): Promise<void> {
  await GradingTask.updateOne(
    { _id: taskId, status: "processing" },
    { $set: { status: "pending" } }
  );
}

export async function touchGradingTaskHeartbeat(taskId: string): Promise<void> {
  await GradingTask.updateOne(
    { _id: taskId },
    { $set: { heartbeatAt: new Date() } }
  );
}

export async function findGradingTaskApplicationIds(
  taskId: string
): Promise<string[]> {
  const task = await GradingTask.findById(taskId, "applicationIds", {
    lean: true,
  }).lean<{ applicationIds?: string[] } | null>();
  return (task?.applicationIds ?? []).map(String);
}

export async function saveGradingTaskApplicationIds(
  taskId: string,
  applicationIds: string[]
): Promise<void> {
  await GradingTask.updateOne({ _id: taskId }, { $set: { applicationIds } });
}

export async function findStaleGradingTaskIds(
  filter: Record<string, unknown>,
  limit: number
): Promise<string[]> {
  const tasks = await GradingTask.find(filter, "_id", { lean: true, limit });
  return tasks.map((task) => String(task._id));
}

export function markGradingTaskCancelled(taskId: string) {
  return GradingTask.findByIdAndUpdate(taskId, {
    status: "failed",
    error: "Cancelled by user",
  });
}

export function markImportCandidateGraded(taskId: string, appId: string) {
  return GradingTask.findByIdAndUpdate(taskId, {
    $set: { [`result.progressMap.${appId}`]: { progress: 100, done: true } },
  });
}

export async function findGradingTaskProgressMapForCompletion(
  taskId: string
): Promise<Record<string, unknown> | undefined> {
  const existing = await GradingTask.findById(taskId).lean<{
    result?: { progressMap?: Record<string, unknown> };
  } | null>();
  const result = existing?.result;
  return result?.progressMap;
}

export function markGradingTaskCompleted(
  taskId: string,
  result: Record<string, unknown>
) {
  return GradingTask.findByIdAndUpdate(taskId, {
    status: "completed",
    result,
  });
}
