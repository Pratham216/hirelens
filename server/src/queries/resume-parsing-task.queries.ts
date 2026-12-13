import { ResumeParsingTask } from "../model/resume-parsing-task.model";
import {
  type UpsertedTaskRow,
  upsertTaskByDedupKey,
} from "./cross-model/transactions.queries";

export type UpsertedResumeParsingTask = UpsertedTaskRow;

export function upsertResumeParsingTaskByDedupKey(
  dedupKey: string,
  setOnInsert: Record<string, unknown>
): Promise<UpsertedResumeParsingTask> {
  return upsertTaskByDedupKey(
    "resume-parsing",
    ResumeParsingTask,
    dedupKey,
    setOnInsert
  );
}

const PARSING_TASK_POLL_FIELDS =
  "status result error fileUrl parserFlow durationMs";

export function findParsingTaskStatusFields(id: string) {
  return ResumeParsingTask.findById(id, PARSING_TASK_POLL_FIELDS).lean();
}

export function markParsingTaskProcessing(
  taskId: string,
  fields: { parserFlow?: string; clearError?: boolean }
) {
  return ResumeParsingTask.findByIdAndUpdate(taskId, {
    status: "processing",
    parserFlow: fields.parserFlow,
    ...(fields.clearError ? { error: null } : {}),
  });
}

export function markParsingTaskCompleted(
  taskId: string,
  fields: { result: unknown; parserFlow: string; durationMs: number }
) {
  return ResumeParsingTask.findByIdAndUpdate(taskId, {
    status: "completed",
    result: fields.result,
    parserFlow: fields.parserFlow,
    durationMs: fields.durationMs,
    error: null,
  });
}

export function markParsingTaskFailed(
  taskId: string,
  error: string,
  durationMs?: number
) {
  return ResumeParsingTask.findByIdAndUpdate(taskId, {
    status: "failed",
    error,
    durationMs,
  });
}

export interface ResumeParsingTaskStatus {
  processId: string;
  status: unknown;
  result: unknown;
  error: unknown;
  fileUrl: unknown;
  parserFlow: unknown;
  durationMs: unknown;
}

export async function findResumeParsingTaskStatus(
  taskId: string
): Promise<ResumeParsingTaskStatus> {
  const task = await findParsingTaskStatusFields(taskId).orFail();

  return {
    processId: taskId,
    status: task.status,
    result: task.result,
    error: task.error,
    fileUrl: task.fileUrl,
    parserFlow: task.parserFlow,
    durationMs: task.durationMs,
  };
}
