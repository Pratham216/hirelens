import { APP_ENV } from "@utils/app-env";
import { getValueFromRedis } from "@utils/global";
import { getEnv } from "@utils/runtime-config.util";

export async function readE2eOtp(
  email: string,
  code: string
): Promise<{ otp: string } | null> {
  if (APP_ENV !== "uat") {
    return null;
  }
  const expected = getEnv("E2E_DEBUG_CODE")?.trim();
  if (!expected || code !== expected) {
    return null;
  }
  const key = email.trim();
  if (!key) {
    return null;
  }
  const otp = await getValueFromRedis(key);
  if (!otp) {
    return null;
  }
  return { otp };
}
