import type { Redis } from "ioredis";
import { createAppRedisClient } from "./redis.config";

let redisClient: Redis | null = null;
let connecting: Promise<Redis> | null = null;

function connectRedisClient(): Promise<Redis> {
  const newClient = createAppRedisClient();

  newClient.on("end", () => {
    if (redisClient === newClient) {
      redisClient = null;
    }
  });
  return Promise.resolve(newClient);
}

function getRedisClient(): Promise<Redis> {
  if (redisClient && redisClient.status === "ready") {
    return Promise.resolve(redisClient);
  }
  if (connecting) {
    return connecting;
  }
  const attempt = connectRedisClient().then(
    (client) => {
      redisClient = client;
      connecting = null;
      return client;
    },
    (error: unknown) => {
      connecting = null;
      return Promise.reject(error);
    }
  );
  connecting = attempt;
  return attempt;
}

async function closeRedisClient(): Promise<void> {
  const client = redisClient;
  redisClient = null;
  connecting = null;
  if (client) {
    await client.quit();
  }
}

export { closeRedisClient, getRedisClient };
