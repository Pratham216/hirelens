import {
  findSignInContextBySession,
  incrementUserLoginStats,
  insertLoginEvent,
  type LoginStatsIncrement,
} from "@queries/login-activity.queries";
import type {
  LoginEventType,
  LoginMethod,
} from "../../constants/login-activity.constants";
import { logger } from "../../utils/logger";
import type { LoginRequestContext } from "../../utils/login-request-context.util";
import { flagAbnormalSignIns } from "./login-flag.service";

export interface TrackLoginEventInput {
  userId: string;
  email: string;
  type: LoginEventType;
  method?: LoginMethod;
  context: LoginRequestContext;
  sessionId?: string;
  replacedSessionId?: string | null;
}

const EMPTY_CONTEXT: LoginRequestContext = {
  ip: "",
  userAgent: "",
  deviceId: "",
};

async function eventContextOf(
  input: TrackLoginEventInput
): Promise<{ context: LoginRequestContext; sessionId: string }> {
  if (input.replacedSessionId === undefined) {
    return { context: input.context, sessionId: input.sessionId ?? "" };
  }
  const replaced = input.replacedSessionId ?? "";
  const found = replaced
    ? await findSignInContextBySession(input.userId, replaced)
    : null;
  return { context: found ?? EMPTY_CONTEXT, sessionId: replaced };
}

const STAT_INCREMENTS: Partial<Record<LoginEventType, LoginStatsIncrement>> = {
  sign_in: { signIns: 1 },
  sign_out: { signOuts: 1 },
  otp_sent: { otpsSent: 1 },
};

async function recordLoginEvent(input: TrackLoginEventInput): Promise<void> {
  const at = new Date();
  const { context, sessionId } = await eventContextOf(input);
  await insertLoginEvent({
    userId: input.userId,
    email: input.email,
    type: input.type,
    method: input.method ?? null,
    ip: context.ip,
    userAgent: context.userAgent,
    deviceId: context.deviceId,
    sessionId,
    at,
  });
  const increment = STAT_INCREMENTS[input.type];
  if (increment) {
    const lastSignIn =
      input.type === "sign_in" ? { at, ip: input.context.ip } : null;
    await incrementUserLoginStats(
      input.userId,
      input.email,
      increment,
      lastSignIn
    );
  }
  if (input.type === "sign_in") {
    flagAbnormalSignIns({ userId: input.userId, email: input.email, at }).catch(
      (error: unknown) => {
        logger.warn("[login-activity] flag check failed", {
          userId: input.userId,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    );
  }
}

export async function trackLoginEvent(
  input: TrackLoginEventInput
): Promise<void> {
  await recordLoginEvent(input).catch((error: unknown) => {
    logger.warn("[login-activity] failed to record login event", {
      userId: input.userId,
      type: input.type,
      error: error instanceof Error ? error.message : String(error),
    });
  });
}
