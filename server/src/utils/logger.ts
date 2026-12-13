import winston from "winston";
import { isDeployedEnv, isProdEnv } from "./app-env";

const REDACT_KEYS = new Set([
  "password",
  "passwd",
  "pwd",
  "token",
  "access_token",
  "accessToken",
  "refresh_token",
  "refreshToken",
  "signature",
  "authorization",
  "secret",
  "keySecret",
]);

const REDACTED = "[REDACTED]";

function redactValue(key: string, value: unknown): unknown {
  if (REDACT_KEYS.has(key) || REDACT_KEYS.has(key.toLowerCase())) {
    return REDACTED;
  }
  if (Array.isArray(value)) {
    return value.map((item) =>
      item && typeof item === "object"
        ? redactObject(item as Record<string, unknown>)
        : item
    );
  }
  if (value && typeof value === "object") {
    return redactObject(value as Record<string, unknown>);
  }
  return value;
}

function redactObject(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    out[key] = redactValue(key, value);
  }
  return out;
}

const redactFormat = winston.format((info) => {
  const redacted = redactObject(info);
  Object.assign(info, redacted);
  return info;
});

function formatIstTimestamp(): string {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000)
    .toISOString()
    .replace("Z", "+05:30");
}

function resolveLevel(): string {
  const fromEnv = process.env.LOG_LEVEL;
  if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  if (process.env.E2E_VERBOSE === "1") {
    return "debug";
  }
  return isProdEnv ? "warn" : "info";
}

export const logger = winston.createLogger({
  level: resolveLevel(),
  format: winston.format.combine(
    redactFormat(),
    winston.format.timestamp({ format: formatIstTimestamp }),
    winston.format.errors({ stack: true }),

    isDeployedEnv
      ? winston.format.json()
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.printf(({ timestamp, level, message, ...rest }) => {
            const extra = Object.keys(rest).length
              ? ` ${JSON.stringify(redactObject(rest as Record<string, unknown>))}`
              : "";
            return `${String(timestamp)} ${String(level)}: ${String(message)}${extra}`;
          })
        )
  ),
  transports: [new winston.transports.Console()],
});
