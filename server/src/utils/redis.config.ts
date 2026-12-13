import type { ConnectionOptions } from "bullmq";
import IORedis, { type RedisOptions } from "ioredis";
import { APP_ENV } from "./app-env";
import { logger } from "./logger";

const REDIS_BASE_OPTIONS: RedisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: false,
  connectTimeout: 20_000,
  keepAlive: 30_000,
  family: 4,
  retryStrategy(times: number) {
    return Math.min(times * 200, 5000);
  },
  reconnectOnError(err: Error) {
    const msg = err.message;
    return (
      msg.includes("READONLY") ||
      msg.includes("ECONNRESET") ||
      msg.includes("ETIMEDOUT") ||
      msg.includes("EPIPE")
    );
  },
};

function redisOptionsFromUrl(url: string): RedisOptions {
  const parsed = new URL(url);
  const useTls = parsed.protocol === "rediss:";
  return {
    ...REDIS_BASE_OPTIONS,
    host: parsed.hostname || "127.0.0.1",
    port: parsed.port ? Number.parseInt(parsed.port, 10) : 6379,
    username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
    password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
    ...(useTls ? { tls: {} } : {}),
  };
}

function redisOptionsFromHostEnv(): RedisOptions | null {
  const host = process.env.REDIS_HOST?.trim();
  if (!host) {
    return null;
  }
  const portRaw = process.env.REDIS_PORT?.trim();
  const port = portRaw ? Number.parseInt(portRaw, 10) : 6379;
  return {
    ...REDIS_BASE_OPTIONS,
    host,
    port: Number.isFinite(port) ? port : 6379,
    username: process.env.REDIS_USERNAME?.trim() || undefined,
    password: process.env.REDIS_PASSWORD?.trim() || undefined,
  };
}

function buildRedisOptions(): RedisOptions {
  const url = process.env.REDIS_URL?.trim();
  if (url) {
    return redisOptionsFromUrl(url);
  }
  return (
    redisOptionsFromHostEnv() ?? {
      ...REDIS_BASE_OPTIONS,
      host: "127.0.0.1",
      port: 6379,
    }
  );
}

function getBullMqPrefix(): string {
  const override = process.env.BULLMQ_PREFIX?.trim();
  if (override) {
    return override;
  }
  return `bull:${APP_ENV}`;
}

function getBullMqRedisOptions(): ConnectionOptions {
  return {
    ...buildRedisOptions(),
    keepAlive: 10_000,
  } as ConnectionOptions;
}

export function getBullMqConnectionConfig(): {
  connection: ConnectionOptions;
  prefix: string;
} {
  return {
    connection: getBullMqRedisOptions(),
    prefix: getBullMqPrefix(),
  };
}

let lastRedisErrorLogAt = 0;
const REDIS_ERROR_LOG_COOLDOWN_MS = 15_000;

function formatRedisError(err: unknown): string {
  if (!(err instanceof Error)) {
    return String(err);
  }
  const code = "code" in err && err.code != null ? String(err.code) : "";
  return [err.message, code].filter(Boolean).join(" ") || "unknown";
}

const APP_REDIS_MAX_RETRIES_PER_REQUEST = 2;
const APP_REDIS_COMMAND_TIMEOUT_MS = 5000;

function attachRedisErrorLogger(client: IORedis): IORedis {
  client.on("error", (err) => {
    const now = Date.now();
    if (now - lastRedisErrorLogAt < REDIS_ERROR_LOG_COOLDOWN_MS) {
      return;
    }
    lastRedisErrorLogAt = now;
    logger.error(`Redis error: ${formatRedisError(err)}`);
  });
  return client;
}

export function createRedisClient(): IORedis {
  return attachRedisErrorLogger(new IORedis(buildRedisOptions()));
}

export function createAppRedisClient(): IORedis {
  return attachRedisErrorLogger(
    new IORedis({
      ...buildRedisOptions(),
      maxRetriesPerRequest: APP_REDIS_MAX_RETRIES_PER_REQUEST,
      commandTimeout: APP_REDIS_COMMAND_TIMEOUT_MS,
    })
  );
}
