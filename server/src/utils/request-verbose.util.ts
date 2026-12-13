import type { Request } from "express";
import { logger } from "./logger";
import { getEnv } from "./runtime-config.util";

type RequestWithId = Request & { requestId?: string };

export function isE2EVerboseEnabled(): boolean {
  const flag = getEnv("E2E_VERBOSE");
  if (flag === "1" || flag === "true") {
    return true;
  }
  const level = getEnv("LOG_LEVEL");
  return level !== undefined && level.trim().toLowerCase() === "debug";
}

export function getRequestId(req: Request): string | undefined {
  const candidate = (req as RequestWithId).requestId;
  if (typeof candidate === "string" && candidate.length > 0) {
    return candidate;
  }
  return undefined;
}

export function logVendorCall(input: {
  vendor: string;
  operation: string;
  requestId?: string;
  durationMs?: number;
  status?: string;
}): void {
  if (!isE2EVerboseEnabled()) {
    return;
  }
  logger.info("Vendor call", { ...input });
}

export function logQueueJob(input: {
  queue: string;
  jobName: string;
  requestId?: string;
  jobId?: string;
  status?: string;
}): void {
  if (!isE2EVerboseEnabled()) {
    return;
  }
  logger.info("Queue job", { ...input });
}
