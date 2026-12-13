import { DEVICE_ID_COOKIE } from "./cookies-options";

export interface LoginRequestContext {
  ip: string;
  userAgent: string;
  deviceId: string;
}

interface LoginRequestLike {
  ip?: string;
  cookies?: Record<string, unknown>;
  get(name: string): string | undefined;
}

const USER_AGENT_MAX_LENGTH = 400;

export function loginRequestContext(
  req: LoginRequestLike
): LoginRequestContext {
  const deviceId = req.cookies?.[DEVICE_ID_COOKIE];
  return {
    ip: req.ip ?? "",
    userAgent: (req.get("user-agent") ?? "").slice(0, USER_AGENT_MAX_LENGTH),
    deviceId: typeof deviceId === "string" ? deviceId : "",
  };
}
