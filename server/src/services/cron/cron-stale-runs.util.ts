import { failStaleRunningCronLogs } from "@queries/cron-admin.queries";

const STALE_RUNNING_LOG_TIMEOUT_MS = 60 * 60 * 1000;

function resolveStaleRunningCutoff(
  now: Date,
  timeoutMs: number = STALE_RUNNING_LOG_TIMEOUT_MS
): Date {
  return new Date(now.getTime() - timeoutMs);
}

export function markStaleRunningLogsFailed(
  now: Date = new Date(),
  timeoutMs: number = STALE_RUNNING_LOG_TIMEOUT_MS
): Promise<number> {
  const cutoff = resolveStaleRunningCutoff(now, timeoutMs);
  return failStaleRunningCronLogs(cutoff, now);
}
