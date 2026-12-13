import type { LoginActivityEventType } from "@hirelens/contracts/rest-login-activity-admin";
import type { ComponentProps } from "react";
import type { StatusBadge } from "@/components/primitives/ui-kit";

type StatusBadgeTone = NonNullable<ComponentProps<typeof StatusBadge>["tone"]>;

export const LOGIN_EVENT_LABELS: Record<LoginActivityEventType, string> = {
  sign_in: "Sign-in",
  sign_out: "Sign-out",
  otp_sent: "OTP sent",
  session_conflict: "Popup shown",
  session_replaced: "Old device signed out",
};

export const LOGIN_EVENT_TONES: Record<
  LoginActivityEventType,
  StatusBadgeTone
> = {
  sign_in: "success",
  sign_out: "muted",
  otp_sent: "info",
  session_conflict: "warning",
  session_replaced: "danger",
};

export const LOGIN_METHOD_LABELS: Record<string, string> = {
  password: "Password",
  otp: "OTP",
  session_switch: "Session switch",
  device_verified: "New device verified",
  daily_sign_out: "3 AM sign-out",
};
