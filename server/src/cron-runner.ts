import {
  claimDueCronJob,
  findDueCronJobsForPoller,
} from "@queries/cron-admin.queries";
import { computeNextCronRun } from "@services/cron/compute-next-run.util";
import { CRON_HANDLERS as HANDLERS } from "@services/cron/cron-handlers.registry";
import { ensureDefaultCronJobs } from "@services/cron/cron-manager.service";
import {
  markCronJobFailed,
  markCronJobRan,
} from "@services/cron/cron-manager-log-lifecycle.service";
import { connect } from "@utils/connect.util";
import cron from "node-cron";
import "./utils/app-env";
import { logger } from "./utils/logger";

async function start(): Promise<void> {
  await connect();
  await ensureDefaultCronJobs();

  cron.schedule("* * * * *", async () => {
    const now = new Date();
    const dueJobs = (await findDueCronJobsForPoller(now)) as Array<{
      _id: { toString(): string };
      handlerKey: string;
      nextRun: unknown;
      schedule: string;
    }>;

    for (const job of dueJobs) {
      const handler = HANDLERS[job.handlerKey as keyof typeof HANDLERS];
      if (!handler) {
        logger.warn("[CRON_RUNNER] No handler registered for job", {
          id: job._id.toString(),
          handlerKey: job.handlerKey,
        });
        continue;
      }

      const claimed = await claimDueCronJob(
        job._id,
        job.nextRun,
        computeNextCronRun(job.schedule)
      );
      if (!claimed) {
        continue;
      }

      handler(job._id.toString()).then(
        async () => {
          await markCronJobRan(job._id.toString());
        },
        async (error: unknown) => {
          await markCronJobFailed(job._id.toString(), error);
        }
      );
    }
  });
}

start();
