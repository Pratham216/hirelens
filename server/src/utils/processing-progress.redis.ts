import { z } from "zod";
import { getRedisClient } from "./connect-redis";
import { parseJsonUnknown } from "./parse-json-safe.util";

const processingProgressEntrySchema = z.looseObject({
  percent: z.number(),
  status: z.string(),
  canceled: z.boolean().optional(),
  cancelled: z.boolean().optional(),
  scenarioId: z.string().optional(),
  userId: z.string().optional(),
  jobId: z.string().optional(),
});

export type ProcessingProgressEntry = z.infer<
  typeof processingProgressEntrySchema
>;

const TTL_SECONDS = 3600;

function key(namespace: string, taskId: string): string {
  return `processing:progress:${namespace}:${taskId}`;
}

export async function setProcessingProgress(
  namespace: string,
  taskId: string,
  entry: ProcessingProgressEntry
): Promise<void> {
  const client = await getRedisClient();
  await client.set(
    key(namespace, taskId),
    JSON.stringify(entry),
    "EX",
    TTL_SECONDS
  );
}

export async function getProcessingProgress(
  namespace: string,
  taskId: string
): Promise<ProcessingProgressEntry | null> {
  const client = await getRedisClient();
  const raw = await client.get(key(namespace, taskId));
  if (!raw) {
    return null;
  }
  return processingProgressEntrySchema.parse(parseJsonUnknown(raw));
}

export async function deleteProcessingProgress(
  namespace: string,
  taskId: string
): Promise<void> {
  const client = await getRedisClient();
  await client.del(key(namespace, taskId));
}

export const INTERVIEW_PROGRESS_NS = "create-interview";
export const RESUME_ANALYSIS_PROGRESS_NS = "resume-analysis";
