import { createAdapter } from "@socket.io/redis-adapter";
import type { Redis } from "ioredis";
import type { Server } from "socket.io";
import { logger } from "../utils/logger";
import { createRedisClient } from "../utils/redis.config";

function ensureRedisReady(client: Redis): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (client.status === "ready") {
      resolve();
      return;
    }
    client.once("ready", () => resolve());
    client.once("error", reject);
  });
}

export function attachSocketRedisAdapter(io: Server): {
  pubClient: Redis;
  subClient: Redis;
} {
  const pubClient = createRedisClient();
  const subClient = createRedisClient();

  pubClient.on("error", (err) => {
    logger.error("Redis socket pubClient error:", err?.message || err);
  });

  subClient.on("error", (err) => {
    logger.error("Redis socket subClient error:", err?.message || err);
  });

  Promise.all([ensureRedisReady(pubClient), ensureRedisReady(subClient)])
    .then(() => {
      io.adapter(createAdapter(pubClient, subClient));
    })
    .catch((err) => {
      logger.error(
        "Failed to initialize socket Redis adapter:",
        (err as Error)?.message
      );
    });

  return { pubClient, subClient };
}
