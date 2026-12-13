import { getRedisClient } from "./connect-redis";

interface RateLimitResult {
  allowed: boolean;
  ttl?: number;
}

export const RateLimiter = {
  async checkAndSetRateLimit(
    key: string,
    windowSeconds: number
  ): Promise<RateLimitResult> {
    const redis = await getRedisClient();

    const result = await redis.set(key, "1", "EX", windowSeconds, "NX");

    if (result === "OK") {
      return { allowed: true };
    }

    const ttl = await redis.ttl(key);
    return {
      allowed: false,
      ttl: ttl > 0 ? ttl : windowSeconds,
    };
  },

  async recordFailedAttempt(
    key: string,
    windowSeconds: number
  ): Promise<number> {
    const redis = await getRedisClient();
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, windowSeconds);
    }
    return count;
  },

  async getFailedAttempts(key: string): Promise<number> {
    const redis = await getRedisClient();
    const raw = await redis.get(key);
    return raw === null ? 0 : Number(raw);
  },

  async getKeyTtlSeconds(key: string): Promise<number | null> {
    const redis = await getRedisClient();
    const ttl = await redis.ttl(key);
    return ttl > 0 ? ttl : null;
  },

  async clearFailedAttempts(key: string): Promise<void> {
    const redis = await getRedisClient();
    await redis.del(key);
  },
};
