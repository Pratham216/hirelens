import { type Job, type Processor, Queue, Worker } from "bullmq";
import { isLocalEnv } from "../../utils/app-env";
import { logger } from "../../utils/logger";
import { getBullMqConnectionConfig } from "../../utils/redis.config";
import { logQueueJob } from "../../utils/request-verbose.util";
import { getEnv } from "../../utils/runtime-config.util";
import {
  BULLMQ_STALLED_INTERVAL_MS,
  buildQueueDefaultJobOptions,
  buildWorkerLimiter,
  reportWorkerJobFailure,
} from "./queue-reliability.util";

const trackedQueues: Queue[] = [];
const trackedWorkers: Worker[] = [];

function shouldStartBullMqWorkers(): boolean {
  if (!isLocalEnv) {
    return true;
  }
  const flag = (getEnv("BULLMQ_WORKERS") ?? "").trim().toLowerCase();
  return flag === "1" || flag === "true";
}

let loggedWorkersDisabled = false;

export async function closeQueuesAndWorkers(): Promise<void> {
  const workers = trackedWorkers.splice(0, trackedWorkers.length);
  const queues = trackedQueues.splice(0, trackedQueues.length);
  await Promise.all(workers.map((worker) => worker.close()));
  await Promise.all(queues.map((queue) => queue.close()));
}

export function defineQueue<DataType>(
  queueName: string,
  overrides?: { attempts?: number }
): Queue<DataType> {
  const queue = new Queue<DataType>(queueName, {
    ...getBullMqConnectionConfig(),
    defaultJobOptions: {
      ...buildQueueDefaultJobOptions(),
      ...(overrides?.attempts ? { attempts: overrides.attempts } : {}),
    },
  });
  queue.on("error", (error) => {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("ECONNRESET") || message.includes("EPIPE")) {
      return;
    }
    logger.error(`[Queue] ${queueName} error`, { error: message });
  });
  trackedQueues.push(queue);
  return queue;
}

export function defineWorker<DataType>(
  queueName: string,
  processor: Processor<DataType>,
  options: { concurrency: number; lockDuration?: number }
): Worker<DataType> {
  if (!shouldStartBullMqWorkers()) {
    if (!loggedWorkersDisabled) {
      loggedWorkersDisabled = true;
      logger.info(
        "[Worker] BullMQ workers disabled in local (set BULLMQ_WORKERS=1 to enable) — avoids Redis Cloud max-client ECONNRESET storms"
      );
    }
    const stub: Pick<Worker<DataType>, "on" | "close"> = {
      on(..._args: Parameters<Worker<DataType>["on"]>) {
        return stub as ReturnType<Worker<DataType>["on"]>;
      },
      close: async () => undefined,
    };
    return stub as Worker<DataType>;
  }

  const verboseProcessor: Processor<DataType> = (job) => {
    logQueueJob({
      queue: queueName,
      jobName: job.name,
      jobId: job.id ?? undefined,
      status: "started",
    });
    return processor(job).then(
      (value) => {
        logQueueJob({
          queue: queueName,
          jobName: job.name,
          jobId: job.id ?? undefined,
          status: "completed",
        });
        return value;
      },
      (error: unknown) => {
        logQueueJob({
          queue: queueName,
          jobName: job.name,
          jobId: job.id ?? undefined,
          status: "failed",
        });
        return Promise.reject(error);
      }
    );
  };
  const worker = new Worker<DataType>(queueName, verboseProcessor, {
    ...getBullMqConnectionConfig(),
    concurrency: options.concurrency,
    ...(options.lockDuration ? { lockDuration: options.lockDuration } : {}),
    limiter: buildWorkerLimiter(),
    stalledInterval: BULLMQ_STALLED_INTERVAL_MS,
    maxStalledCount: 2,
  });
  worker.on("error", (error) => {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("ECONNRESET") || message.includes("EPIPE")) {
      return;
    }
    logger.error(`[Worker] ${queueName} error`, { error: message });
  });
  trackedWorkers.push(worker);
  return worker;
}

export function reportQueueFailure(
  queue: Queue,
  queueName: string,
  job: Job | undefined,
  err: unknown,
  details?: Record<string, unknown>
): Promise<void> {
  return reportWorkerJobFailure({
    queueName,
    jobId: job?.id,
    userId:
      (job?.data as { userId?: string | null } | undefined)?.userId ?? null,
    error: err,
    getWaitingCount: async () => {
      const counts = await queue.getJobCounts("waiting");
      return counts.waiting;
    },
    details,
  });
}
