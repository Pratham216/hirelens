import { z } from "zod";
import { getRedisClient } from "./connect-redis";
import { parseJsonUnknown } from "./parse-json-safe.util";
import { withTimeout } from "./with-timeout.util";

const cachedResumeParseSchema = z.looseObject({
  parsedData: z.record(z.string(), z.unknown()),
  parserUsed: z.enum(["pratham", "whitetable"]),
});

export type CachedResumeParse = z.infer<typeof cachedResumeParseSchema>;

const CACHE_VERSION = "v2";

const CACHE_TTL_SECONDS = 30 * 24 * 60 * 60;

const REDIS_TIMEOUT_MS = 2000;

function contentKey(contentHash: string): string {
  return `resume-parse:${CACHE_VERSION}:content:${contentHash}`;
}

export async function getCachedResumeParseByContent(
  contentHash: string
): Promise<CachedResumeParse | null> {
  const client = await getRedisClient();
  const raw = await withTimeout(
    client.get(contentKey(contentHash)),
    REDIS_TIMEOUT_MS,
    `Resume parse cache read timed out after ${REDIS_TIMEOUT_MS}ms`
  );

  if (!raw) {
    return null;
  }

  return cachedResumeParseSchema.parse(parseJsonUnknown(raw));
}

export async function setCachedResumeParseByContent(
  contentHash: string,
  value: CachedResumeParse
): Promise<void> {
  const client = await getRedisClient();
  await withTimeout(
    client.set(
      contentKey(contentHash),
      JSON.stringify(value),
      "EX",
      CACHE_TTL_SECONDS
    ) as Promise<unknown>,
    REDIS_TIMEOUT_MS,
    `Resume parse cache write timed out after ${REDIS_TIMEOUT_MS}ms`
  );
}
