import { findCronJobForTrigger } from "@queries/cron-admin.queries";
import { CRON_HANDLERS } from "./cron-handlers.registry";
import {
  markCronJobFailed,
  markCronJobRan,
} from "./cron-manager-log-lifecycle.service";

export async function triggerCronJobInBackground(id: string): Promise<void> {
  const job = (await findCronJobForTrigger(id).orFail()) as {
    _id: { toString(): string };
    handlerKey: string;
  };
  const handler = CRON_HANDLERS[job.handlerKey as keyof typeof CRON_HANDLERS];
  const jobId = job._id.toString();

  if (!handler) {
    await markCronJobFailed(
      jobId,
      `No handler registered for key ${job.handlerKey}`
    );
    return;
  }
  handler(jobId).then(
    async () => {
      await markCronJobRan(jobId);
    },
    async (error: unknown) => {
      await markCronJobFailed(jobId, error);
    }
  );
}
