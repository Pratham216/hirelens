import {
  findLastDeviceVerifiedAt,
  findSignInDeviceIdsSince,
} from "@queries/login-activity.queries";
import {
  DEVICE_COUNT_RESET_HOUR_IST,
  NEW_DEVICE_CHECK_AFTER_DEVICES,
} from "../../constants/login-activity.constants";
import { lastIstHourBoundary } from "../../utils/ist-day.util";
import { getEnv } from "../../utils/runtime-config.util";
import { hasActiveSessionConflict } from "./session-tokens.service";

export type SignInGateReason = "active_session" | "new_device";

export interface SignInGate {
  otpRequired: boolean;
  reason: SignInGateReason;
  deviceId: string;
}

export function isSessionSwitchOtpRequired(): boolean {
  return getEnv("SESSION_SWITCH_OTP_ENABLED")?.trim().toLowerCase() === "true";
}

export async function deviceCountWindowStart(
  userId: string,
  now: Date
): Promise<Date> {
  const resetAt = lastIstHourBoundary(now, DEVICE_COUNT_RESET_HOUR_IST);
  const verifiedAt = await findLastDeviceVerifiedAt(userId);
  return verifiedAt && verifiedAt > resetAt ? verifiedAt : resetAt;
}

export async function isNewDeviceCheckRequired(
  userId: string,
  deviceId: string,
  now: Date = new Date()
): Promise<boolean> {
  if (!isSessionSwitchOtpRequired()) {
    return false;
  }
  const since = await deviceCountWindowStart(userId, now);
  const seen = await findSignInDeviceIdsSince(userId, since);
  if (deviceId !== "" && seen.includes(deviceId)) {
    return false;
  }
  return seen.length >= NEW_DEVICE_CHECK_AFTER_DEVICES;
}

export async function resolveSignInGate(
  user: { _id: unknown; email?: string; active_session_id?: string | null },
  deviceId: string
): Promise<SignInGate | null> {
  if (await isNewDeviceCheckRequired(String(user._id), deviceId)) {
    return { otpRequired: true, reason: "new_device", deviceId };
  }
  if (await hasActiveSessionConflict(user)) {
    return { otpRequired: false, reason: "active_session", deviceId };
  }
  return null;
}
