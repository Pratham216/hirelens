import {
  createDefaultCronJob,
  findCronJobByHandlerKey,
  findCronJobForUpdate,
  persistCronJobDocument,
} from "@queries/cron-admin.queries";

import { computeNextCronRun } from "./compute-next-run.util";
import { markStaleRunningLogsFailed } from "./cron-stale-runs.util";

export type CronHandlerKey =
  | "flagged_candidates_digest"
  | "login_activity_daily_report"
  | "daily_sign_out";

interface CronJobDefinition {
  name: string;
  description?: string;
  schedule: string;
  handlerKey: CronHandlerKey;
  config?: Record<string, unknown>;
}

const DEFAULT_JOBS: CronJobDefinition[] = [
  {
    name: "Flagged Candidates Daily Digest",
    description:
      "Daily email digest of candidates flagged by authorized users (sent at 11 AM)",
    schedule: "0 11 * * *",
    handlerKey: "flagged_candidates_digest",
  },
  {
    name: "Login Activity Daily Report",
    description:
      "Daily email of recruiter sign-ins, sign-outs, OTPs and distinct IPs for the previous IST day (sent at 9 AM)",
    schedule: "0 9 * * *",
    handlerKey: "login_activity_daily_report",
  },
  {
    name: "Daily Sign-out",
    description:
      "Signs out every recruiter session at 3 AM IST so everyone signs in fresh each day",
    schedule: "0 3 * * *",
    handlerKey: "daily_sign_out",
  },
];

export async function ensureDefaultCronJobs(): Promise<void> {
  for (const def of DEFAULT_JOBS) {
    const existing = await findCronJobByHandlerKey(def.handlerKey);

    if (existing) {
      continue;
    }

    const nextRun = computeNextCronRun(def.schedule);
    await createDefaultCronJob({
      name: def.name,
      description: def.description,
      schedule: def.schedule,
      handlerKey: def.handlerKey,
      nextRun,
      config: def.config ?? {},
    });
  }

  await markStaleRunningLogsFailed();
}

export async function updateCronJobById(
  id: string,
  updates: Partial<{
    schedule: string;
    status: "active" | "paused";
    description: string;
  }>
): Promise<unknown> {
  const job = await findCronJobForUpdate(id).orFail();
  if (updates.schedule !== undefined) {
    job.schedule = updates.schedule;
    job.nextRun = computeNextCronRun(job.schedule) ?? undefined;
  }

  if (updates.status) {
    job.status = updates.status;
  }

  if (updates.description !== undefined) {
    job.description = updates.description;
  }

  await persistCronJobDocument(job);
  return job.toObject();
}
