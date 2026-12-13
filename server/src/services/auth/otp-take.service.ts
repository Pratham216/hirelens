import { getRedisClient } from "../../utils/connect-redis";
import { deleteValueFromRedis, getValueFromRedis } from "../../utils/global";

const OTP_TTL_SECONDS = 600;

export type OtpTake = "consumed" | "mismatch" | "missing";

const OTP_COMPARE_AND_DEL_LUA = [
  "local v = redis.call('GET', KEYS[1])",
  "if (not v) then return -1 end",
  "if (v == ARGV[1]) then redis.call('DEL', KEYS[1]) return 1 end",
  "return 0",
].join("\n");

interface OtpRedisClient {
  eval(script: string, numKeys: number, ...args: string[]): Promise<unknown>;
  getDel?(key: string): Promise<string | null>;
  get?(key: string): Promise<string | null>;
  del?(key: string): Promise<unknown>;
  set?(key: string, value: string, ...args: unknown[]): Promise<unknown>;
  expire?(key: string, seconds: number): Promise<unknown>;
}

const interpretLuaTakeResult = (result: unknown): OtpTake => {
  if (result === 1) {
    return "consumed";
  }
  if (result === 0) {
    return "mismatch";
  }
  return "missing";
};

const takeOtpViaLua = async (
  client: OtpRedisClient,
  email_id: string,
  otp: string
): Promise<OtpTake | null> => {
  if (typeof client.eval !== "function") {
    return null;
  }
  const result = await client.eval(OTP_COMPARE_AND_DEL_LUA, 1, email_id, otp);
  return interpretLuaTakeResult(result);
};

const restoreMismatchedOtp = async (
  client: OtpRedisClient,
  email_id: string,
  taken: string
): Promise<void> => {
  if (typeof client.set !== "function") {
    return;
  }
  await client.set(email_id, taken);
  if (typeof client.expire === "function") {
    await client.expire(email_id, OTP_TTL_SECONDS);
  }
};

const takeOtpViaGetDel = async (
  client: OtpRedisClient,
  email_id: string,
  otp: string
): Promise<OtpTake | null> => {
  if (typeof client.getDel !== "function") {
    return null;
  }
  const taken = await client.getDel(email_id);
  if (taken === null) {
    return "missing";
  }
  if (taken === otp) {
    return "consumed";
  }
  await restoreMismatchedOtp(client, email_id, taken);
  return "mismatch";
};

const takeOtpBestEffort = async (
  email_id: string,
  otp: string
): Promise<OtpTake> => {
  const current = await getValueFromRedis(email_id);
  if (current === null) {
    return "missing";
  }
  if (current !== otp) {
    return "mismatch";
  }
  await deleteValueFromRedis(email_id);
  return "consumed";
};

export async function takeOtpIfMatches(
  email_id: string,
  otp: string
): Promise<OtpTake> {
  const redisClient = await getRedisClient();
  const client: OtpRedisClient = redisClient;

  const luaTake = await takeOtpViaLua(client, email_id, otp);
  if (luaTake !== null) {
    return luaTake;
  }

  const getDelTake = await takeOtpViaGetDel(client, email_id, otp);
  if (getDelTake !== null) {
    return getDelTake;
  }

  return takeOtpBestEffort(email_id, otp);
}
