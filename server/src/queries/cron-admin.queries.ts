import { CronJob } from "../model/cron-job.model";
import { CronJobLog } from "../model/cron-job-log.model";
import { parsePagination } from "../utils/pagination.util";

export type ICronJobLog = import("../model/cron-job-log.model").ICronJobLog;

export async function findCronJobLogEntries(
  cronJobId: string,
  limit?: unknown
): Promise<unknown[]> {
  const { limit: parsedLimit } = parsePagination(
    { limit },
    { limit: 50, maxLimit: 100 }
  );
  const docs = await CronJobLog.find({ cronJobId }, null, {
    sort: { startedAt: -1 },
    limit: parsedLimit,
    lean: true,
  }).exec();
  return docs;
}

export function findCronJobForTrigger(cronJobId: string) {
  return CronJob.findById(cronJobId);
}

export async function findDueCronJobsForPoller(now: Date): Promise<unknown[]> {
  const docs = await CronJob.find(
    { status: "active", nextRun: { $lte: now } },
    null,
    { lean: true }
  ).exec();
  return docs;
}

export async function claimDueCronJob(
  jobId: unknown,
  expectedNextRun: unknown,
  claimedNextRun: Date | null
): Promise<boolean> {
  const result = await CronJob.updateOne(
    { _id: jobId, status: "active", nextRun: expectedNextRun },
    { $set: { nextRun: claimedNextRun } }
  ).exec();
  return (result.modifiedCount ?? 0) > 0;
}

export function findCronJobByHandlerKey(
  handlerKey: string
): Promise<unknown | null> {
  return CronJob.findOne({ handlerKey }).exec();
}

export interface DefaultCronJobDefinition {
  name: string;
  description?: string;
  schedule: string;
  handlerKey: string;
  nextRun: Date | null;
  config?: Record<string, unknown>;
}

export function createDefaultCronJob(def: DefaultCronJobDefinition) {
  return CronJob.create({
    name: def.name,
    description: def.description,
    schedule: def.schedule,
    handlerKey: def.handlerKey,
    status: "paused",
    nextRun: def.nextRun,
    config: def.config ?? {},
  });
}

export async function findAllCronJobsSorted(): Promise<unknown[]> {
  const jobs = await CronJob.find({}, null, {
    sort: { name: 1 },
    lean: true,
  }).exec();
  return jobs;
}

export function findCronJobForUpdate(jobId: string) {
  return CronJob.findById(jobId);
}

interface SaveableCronDocument {
  save: () => Promise<unknown>;
}

export function persistCronJobDocument(
  doc: SaveableCronDocument
): Promise<unknown> {
  return doc.save();
}

export function createCronJobRunLog(params: {
  cronJobId: string;
  triggeredBy?: string;
}): Promise<ICronJobLog> {
  return CronJobLog.create({
    cronJobId: params.cronJobId,
    startedAt: new Date(),
    status: "running",
    triggeredBy: params.triggeredBy,
  }) as Promise<ICronJobLog>;
}

export function findCronJobLogForCompletion(
  logId: string
): Promise<ICronJobLog | null> {
  return CronJobLog.findById(logId).exec();
}

export function persistCronJobLogDocument(
  doc: SaveableCronDocument
): Promise<unknown> {
  return doc.save();
}

const STALE_RUN_FAILURE_MESSAGE =
  "Scheduler restarted or crashed before this run finished";

export async function failStaleRunningCronLogs(
  cutoff: Date,
  now: Date
): Promise<number> {
  const result = await CronJobLog.updateMany(
    { status: "running", startedAt: { $lt: cutoff } },
    {
      $set: {
        status: "failed",
        finishedAt: now,
        errorMessage: STALE_RUN_FAILURE_MESSAGE,
      },
    }
  ).exec();
  return result.modifiedCount ?? 0;
}
