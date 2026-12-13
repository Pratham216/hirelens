import { UnrecoverableError } from "bullmq";
import { logger } from "../../utils/logger";
import { captureEvent, captureException } from "../../utils/posthog";

export const CV_GRADING_WORKER_CONCURRENCY = 10;

export const CV_PROCESSING_WORKER_CONCURRENCY = 10;

export const RESUME_PARSING_WORKER_CONCURRENCY = 50;

export const CV_GRADING_BATCH_FANOUT = 30;

export const CV_GRADING_ATTEMPT_TIMEOUT_MS = 3 * 60 * 1000;

export const CV_GRADING_CANDIDATE_TIMEOUT_MS = 8 * 60 * 1000;

export const CV_GRADING_LOCK_DURATION_MS = 5 * 60 * 1000;

export const CV_GRADING_HEARTBEAT_INTERVAL_MS = 60 * 1000;

export const CV_GRADING_PROCESSING_STALE_MS = 15 * 60 * 1000;

export const CV_GRADING_PENDING_STALE_MS = 6 * 60 * 60 * 1000;

export const CV_GRADING_SWEEP_INTERVAL_MS = 5 * 60 * 1000;

const WORKER_RATE_LIMIT_MAX = 10;

const WORKER_RATE_LIMIT_DURATION_MS = 1000;

const QUEUE_RETRY_ATTEMPTS = 3;

const QUEUE_RETRY_BACKOFF_MS = 3000;

const QUEUE_REMOVE_ON_COMPLETE = 100;

const QUEUE_REMOVE_ON_FAIL = 200;

const QUEUE_BACKLOG_ALERT_THRESHOLD = 500;

export const BULLMQ_STALLED_INTERVAL_MS = 15_000;

const COMPLETED_JOB_MAX_AGE_SECONDS = 24 * 60 * 60;

const FAILED_JOB_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

interface JobRetention {
  age: number;
  count: number;
}

export function keepCompletedJobs(count: number): JobRetention {
  return { age: COMPLETED_JOB_MAX_AGE_SECONDS, count };
}

export function keepFailedJobs(count: number): JobRetention {
  return { age: FAILED_JOB_MAX_AGE_SECONDS, count };
}

export function buildQueueDefaultJobOptions(): {
  attempts: number;
  backoff: { type: "exponential"; delay: number };
  removeOnComplete: JobRetention;
  removeOnFail: JobRetention;
} {
  return {
    attempts: QUEUE_RETRY_ATTEMPTS,
    backoff: { type: "exponential", delay: QUEUE_RETRY_BACKOFF_MS },
    removeOnComplete: keepCompletedJobs(QUEUE_REMOVE_ON_COMPLETE),
    removeOnFail: keepFailedJobs(QUEUE_REMOVE_ON_FAIL),
  };
}

export function buildWorkerLimiter(): { max: number; duration: number } {
  return {
    max: WORKER_RATE_LIMIT_MAX,
    duration: WORKER_RATE_LIMIT_DURATION_MS,
  };
}

function isFinalJobAttempt(attemptsMade: number, maxAttempts: number): boolean {
  return attemptsMade + 1 >= maxAttempts;
}

export function hasJobExhaustedAttempts(job: {
  attemptsMade: number;
  finishedOn?: number | null;
  opts: { attempts?: number };
}): boolean {
  return (
    typeof job.finishedOn === "number" ||
    job.attemptsMade >= (job.opts.attempts ?? 1)
  );
}

export function isTerminalAttemptFailure(
  job: { attemptsMade: number; opts: { attempts?: number } },
  error: unknown
): boolean {
  const isUnrecoverable =
    error instanceof UnrecoverableError ||
    (error instanceof Error && error.name === "UnrecoverableError");
  return (
    isUnrecoverable ||
    isFinalJobAttempt(job.attemptsMade, job.opts.attempts ?? 1)
  );
}

export async function runWithRetry<T>(
  operation: (attempt: number) => Promise<T>,
  options?: { maxAttempts?: number; baseDelayMs?: number; label?: string }
): Promise<T> {
  const maxAttempts = options?.maxAttempts ?? 2;
  const baseDelayMs = options?.baseDelayMs ?? 500;
  const label = options?.label ?? "operation";
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const attemptStart = Date.now();
    try {
      const value = await operation(attempt);
      if (attempt > 1) {
        logger.info(
          `[runWithRetry] OK ${label} attempt=${attempt}/${maxAttempts} durationMs=${Date.now() - attemptStart}`
        );
      }
      return value;
    } catch (error: unknown) {
      lastError = error;
      const err = error as {
        name?: string;
        message?: string;
        status?: number;
        code?: string | number;
        response?: { status?: number };
      };
      logger.warn(
        `[runWithRetry] FAILED ${label} attempt=${attempt}/${maxAttempts} durationMs=${Date.now() - attemptStart} status=${err?.status ?? err?.response?.status ?? "?"} code=${err?.code ?? "?"} name=${err?.name ?? "?"} message=${err?.message ?? String(error)}`
      );
      if (attempt < maxAttempts) {
        const delayMs = baseDelayMs * 2 ** (attempt - 1);
        logger.info(`[runWithRetry] RETRYING ${label} in ${delayMs}ms`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  logger.error(
    `[runWithRetry] EXHAUSTED ${label} after ${maxAttempts} attempts`
  );
  return Promise.reject(lastError);
}

export async function reportWorkerJobFailure(options: {
  queueName: string;
  jobId?: string;
  userId?: string | null;
  error: unknown;
  getWaitingCount: () => Promise<number>;
  details?: Record<string, unknown>;
}): Promise<void> {
  const { queueName, jobId, userId, error, getWaitingCount, details } = options;
  captureException(userId, error, {
    queue: queueName,
    jobId,
    event: "job_failed",
    ...details,
  });
  await getWaitingCount().then(
    (waiting) => {
      if (waiting >= QUEUE_BACKLOG_ALERT_THRESHOLD) {
        captureEvent(userId, "queue_backlog_alert", {
          queue: queueName,
          waiting,
          threshold: QUEUE_BACKLOG_ALERT_THRESHOLD,
        });
      }
    },
    () => undefined
  );
}
