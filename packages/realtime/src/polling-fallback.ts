export const DISCONNECTED_POLL_INTERVAL_MS = 30_000;

export const STANDARD_POLL_INTERVAL_MS = 2000;

export const DEFAULT_MAX_CONSECUTIVE_POLL_ERRORS = 5;

export function getPollingRefetchInterval(
  connected: boolean,
  fallbackMs = DISCONNECTED_POLL_INTERVAL_MS
): number | false {
  return connected ? false : fallbackMs;
}
