import type { ICronJobLog } from "@queries/cron-admin.queries";
import {
  createCronJobRunLog,
  findCronJobForTrigger,
  findCronJobForUpdate,
  findCronJobLogForCompletion,
  persistCronJobDocument,
  persistCronJobLogDocument,
} from "@queries/cron-admin.queries";
import { computeNextCronRun } from "./compute-next-run.util";

export async function requireActiveCronJobForRun(
  cronJobId: string
): Promise<unknown | null> {
  const job = (await findCronJobForTrigger(cronJobId)) as null | {
    status?: unknown;
  };
  if (job?.status !== "active") {
    return null;
  }
  return job;
}

export async function createCronJobLog(params: {
  cronJobId: string;
  triggeredBy?: string;
}): Promise<ICronJobLog> {
  const log = await createCronJobRunLog({
    cronJobId: params.cronJobId,
    triggeredBy: params.triggeredBy,
  });
  return log;
}

export async function completeCronJobLog(params: {
  logId: string;
  status: "success" | "failed";
  errorMessage?: string;
  summary?: unknown;
  logs?: string[];
}): Promise<void> {
  const log = await findCronJobLogForCompletion(params.logId);
  if (!log) {
    return;
  }

  const finishedAt = new Date();
  const durationMs =
    log.startedAt == null
      ? undefined
      : finishedAt.getTime() - log.startedAt.getTime();

  log.finishedAt = finishedAt;
  log.durationMs = durationMs;
  log.status = params.status;
  log.errorMessage = params.errorMessage;
  if (params.summary !== undefined) {
    log.summary = params.summary;
  }
  if (params.logs && params.logs.length > 0) {
    log.logs = params.logs;
  }

  await persistCronJobLogDocument(log);
}

export async function markCronJobRan(jobId: string): Promise<void> {
  const job = await findCronJobForUpdate(jobId);
  if (!job) {
    return;
  }
  const now = new Date();
  job.lastRun = now;
  job.lastStatus = "succeeded";
  job.set("lastError", null);
  job.lastFinishedAt = now;
  job.nextRun = computeNextCronRun(job.schedule) ?? undefined;
  await persistCronJobDocument(job);
}

export async function markCronJobFailed(
  jobId: string,
  error: unknown
): Promise<void> {
  const job = await findCronJobForUpdate(jobId);
  if (!job) {
    return;
  }
  const now = new Date();
  const message =
    error instanceof Error ? error.message : String(error ?? "Unknown error");
  job.lastRun = now;
  job.lastStatus = "failed";
  job.lastError = message.slice(0, 1000);
  job.lastFinishedAt = now;
  job.nextRun = computeNextCronRun(job.schedule) ?? undefined;
  await persistCronJobDocument(job);
}
