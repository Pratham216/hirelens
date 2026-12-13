import { z } from "zod";
import { getRedisClient } from "./connect-redis";
import { logger } from "./logger";
import { parseJsonUnknown } from "./parse-json-safe.util";

const AUTH_USER_CACHE_PREFIX = "authz:user:v1:";
const AUTH_USER_CACHE_TTL_SECONDS = 90;

const cachedAuthUserSchema = z.looseObject({
  email: z.string(),
  name: z.string().nullish(),
  activeSessionId: z.string().nullable(),
  isHireLensUser: z.boolean(),
});

export type CachedAuthUser = z.infer<typeof cachedAuthUserSchema>;

function cacheKey(userId: string): string {
  return `${AUTH_USER_CACHE_PREFIX}${userId}`;
}

export async function getCachedAuthUser(
  userId: string
): Promise<CachedAuthUser | null> {
  const client = await getRedisClient();
  const raw = await client.get(cacheKey(userId));
  if (!raw) {
    return null;
  }
  const parsed = cachedAuthUserSchema.safeParse(parseJsonUnknown(raw));
  if (!parsed.success) {
    logger.warn("Stale auth cache entry dropped", { userId });
    await client.del(cacheKey(userId));
    return null;
  }
  return parsed.data;
}

export async function setCachedAuthUser(
  userId: string,
  user: CachedAuthUser
): Promise<void> {
  const client = await getRedisClient();
  await client.set(
    cacheKey(userId),
    JSON.stringify(user),
    "EX",
    AUTH_USER_CACHE_TTL_SECONDS
  );
}

export async function invalidateCachedAuthUser(userId: string): Promise<void> {
  const client = await getRedisClient();
  await client.del(cacheKey(userId));
}
