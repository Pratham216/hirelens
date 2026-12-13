import {
  findAllCronJobsSorted,
  findCronJobLogEntries,
} from "@queries/cron-admin.queries";

export function listCronJobs() {
  return findAllCronJobsSorted();
}

export function listCronJobLogs(cronJobId: string, limit?: unknown) {
  return findCronJobLogEntries(cronJobId, limit);
}
