export type WaitForProcessingOutcome =
  | {
      status: "completed";
      result?: unknown;
      percent?: number;
      message?: string;
    }
  | {
      status: "failed";
      error: string;
      percent?: number;
      message?: string;
    };

interface ProcessingTaskSnapshot {
  state?: string;
  progress?: number;
  percent?: number;
  message?: string;
  result?: unknown;
  error?: string | null;
}

import {
  DEFAULT_MAX_CONSECUTIVE_POLL_ERRORS,
  STANDARD_POLL_INTERVAL_MS,
} from "./polling-fallback";

export interface WaitForProcessingTaskOptions {
  taskId: string;
  signal?: AbortSignal;
  pollIntervalMs?: number;
  maxConsecutiveFetchErrors?: number;
  maxConsecutiveRateLimited?: number;
  fetchTask: (taskId: string) => Promise<ProcessingTaskSnapshot | null>;
}

function getRateLimitStatus(error: unknown): number | null {
  if (typeof error !== "object" || error === null) {
    return null;
  }
  const status = (error as { response?: { status?: number } }).response?.status;
  if (status === 429) {
    return status;
  }
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("too many requests") || message.includes("rate limit")) {
    return 429;
  }
  return null;
}

function getRetryAfterMs(error: unknown): number | null {
  if (typeof error !== "object" || error === null) {
    return null;
  }
  const headers = (error as { response?: { headers?: unknown } }).response
    ?.headers;
  if (typeof headers !== "object" || headers === null) {
    return null;
  }
  const raw =
    (headers as Record<string, string | undefined>)["retry-after"] ??
    (headers as Record<string, string | undefined>)["Retry-After"];
  if (!raw) {
    return null;
  }
  const seconds = Number(raw);
  if (!Number.isFinite(seconds) || seconds < 0) {
    return null;
  }
  return Math.min(seconds * 1000, 60_000);
}

function mapSnapshotToOutcome(
  snapshot: ProcessingTaskSnapshot | null
): WaitForProcessingOutcome | null {
  if (!snapshot) {
    return null;
  }
  if (snapshot.state === "failed") {
    return {
      status: "failed",
      error:
        typeof snapshot.error === "string" && snapshot.error.length > 0
          ? snapshot.error
          : "Processing failed",
    };
  }
  if (snapshot.state === "completed") {
    return {
      status: "completed",
      result: snapshot.result,
      percent:
        typeof snapshot.percent === "number" ? snapshot.percent : undefined,
      message: snapshot.message,
    };
  }
  return null;
}

function resolvePollFetchError(args: {
  signal?: AbortSignal;
  consecutiveFetchErrors: number;
  maxConsecutiveFetchErrors: number;
  fail: (error: Error) => void;
  scheduleRetry: () => void;
}): number {
  if (args.signal?.aborted) {
    args.fail(new DOMException("Aborted", "AbortError"));
    return args.consecutiveFetchErrors;
  }
  const nextCount = args.consecutiveFetchErrors + 1;
  if (
    args.maxConsecutiveFetchErrors > 0 &&
    nextCount >= args.maxConsecutiveFetchErrors
  ) {
    args.fail(
      new Error("Lost connection to the server while waiting for the task.")
    );
    return nextCount;
  }
  args.scheduleRetry();
  return nextCount;
}

function resolveRateLimitedFetch(args: {
  consecutiveRateLimited: number;
  maxConsecutiveRateLimited: number;
  deadline: number;
  retryAfterMs: number | null;
  pollIntervalMs: number;
  fail: (error: Error) => void;
  scheduleRetry: (delayMs: number) => void;
}): number {
  const nextCount = args.consecutiveRateLimited + 1;
  if (
    nextCount > args.maxConsecutiveRateLimited ||
    Date.now() > args.deadline
  ) {
    args.fail(
      new Error(
        "Too many requests right now. Please wait a couple of minutes and try again."
      )
    );
    return nextCount;
  }
  args.scheduleRetry(args.retryAfterMs ?? args.pollIntervalMs);
  return nextCount;
}

export function waitForProcessingTask(
  options: WaitForProcessingTaskOptions
): Promise<WaitForProcessingOutcome> {
  const { taskId, signal, fetchTask } = options;
  const pollIntervalMs = options.pollIntervalMs ?? STANDARD_POLL_INTERVAL_MS;
  const maxConsecutiveFetchErrors =
    options.maxConsecutiveFetchErrors ?? DEFAULT_MAX_CONSECUTIVE_POLL_ERRORS;
  const maxConsecutiveRateLimited = options.maxConsecutiveRateLimited ?? 8;
  const deadline = Date.now() + 5 * 60 * 1000;

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let consecutiveFetchErrors = 0;
    let consecutiveRateLimited = 0;

    const settle = (outcome: WaitForProcessingOutcome) => {
      if (settled) {
        return;
      }
      settled = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      signal?.removeEventListener("abort", onAbort);
      resolve(outcome);
    };

    const fail = (error: Error) => {
      if (settled) {
        return;
      }
      settled = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      signal?.removeEventListener("abort", onAbort);
      reject(error);
    };

    const onAbort = () => {
      fail(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });

    const poll = async (): Promise<void> => {
      if (settled) {
        return;
      }
      let snapshot: ProcessingTaskSnapshot | null = null;
      try {
        snapshot = await fetchTask(taskId);
        consecutiveFetchErrors = 0;
        consecutiveRateLimited = 0;
      } catch (error: unknown) {
        if (getRateLimitStatus(error) === 429) {
          consecutiveFetchErrors = 0;
          consecutiveRateLimited = resolveRateLimitedFetch({
            consecutiveRateLimited,
            maxConsecutiveRateLimited,
            deadline,
            retryAfterMs: getRetryAfterMs(error),
            pollIntervalMs,
            fail,
            scheduleRetry: (delayMs) => {
              timer = setTimeout(() => {
                poll();
              }, delayMs);
            },
          });
          return;
        }
        consecutiveFetchErrors = resolvePollFetchError({
          signal,
          consecutiveFetchErrors,
          maxConsecutiveFetchErrors,
          fail,
          scheduleRetry: () => {
            timer = setTimeout(() => {
              poll();
            }, pollIntervalMs);
          },
        });
        return;
      }
      const outcome = mapSnapshotToOutcome(snapshot);
      if (outcome) {
        settle(outcome);
        return;
      }
      timer = setTimeout(() => {
        poll();
      }, pollIntervalMs);
    };

    poll();
  });
}
