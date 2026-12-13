export const LOGIN_EVENT_TYPES = [
  "sign_in",
  "sign_out",
  "otp_sent",
  "session_conflict",
  "session_replaced",
] as const;

export type LoginEventType = (typeof LOGIN_EVENT_TYPES)[number];

export const LOGIN_METHODS = [
  "password",
  "google",
  "otp",
  "session_switch",
  "device_verified",
  "daily_sign_out",
] as const;

export type LoginMethod = (typeof LOGIN_METHODS)[number];

export const DEFAULT_DAILY_SIGN_IN_FLAG_THRESHOLD = 30;

export const SESSION_SWITCH_OTP_SCOPE = "session-switch";

export const NEW_DEVICE_CHECK_AFTER_DEVICES = 2;

export const DEVICE_COUNT_RESET_HOUR_IST = 3;

export const DAILY_SIGN_OUT_SESSION_ID = "daily-sign-out";
