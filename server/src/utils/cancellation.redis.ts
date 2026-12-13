import { getRedisClient } from "./connect-redis";

class RedisCancelStore {
  private readonly PREFIX = "cancel:task:";

  private readonly TTL_SECONDS = 86_400;

  async cancelTask(taskId: string): Promise<void> {
    const key = `${this.PREFIX}${taskId}`;
    const client = await getRedisClient();
    await client.set(key, "1", "EX", this.TTL_SECONDS);
  }

  async isCancelled(taskId: string): Promise<boolean> {
    const key = `${this.PREFIX}${taskId}`;
    const client = await getRedisClient();
    const result = await client.get(key);
    return result === "1";
  }

  async clearCancel(taskId: string): Promise<void> {
    const key = `${this.PREFIX}${taskId}`;
    const client = await getRedisClient();
    await client.del(key);
  }
}

export const redisCancelStore = new RedisCancelStore();
