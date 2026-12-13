import { getRedisClient } from "./connect-redis";

const setvalueToRedis = async (key: string, value: string): Promise<void> => {
  const redisClient = await getRedisClient();
  await redisClient.set(key, value);
  await redisClient.expire(key, 600);
};

const getValueFromRedis = async (key: string): Promise<string | null> => {
  const redisClient = await getRedisClient();
  const value = await redisClient.get(key);
  return value;
};

const deleteValueFromRedis = async (key: string): Promise<void> => {
  const redisClient = await getRedisClient();
  await redisClient.del(key);
};

export { deleteValueFromRedis, getValueFromRedis, setvalueToRedis };
