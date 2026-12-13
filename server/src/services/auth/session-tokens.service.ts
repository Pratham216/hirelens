import { randomUUID } from "node:crypto";
import { findUserLeanById, setHrSessionTokens } from "@queries/user.queries";
import { isClientHrUser } from "@queries/user-hr.queries";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { SaveOptions } from "mongoose";
import type { StringValue } from "ms";
import { StatusCodes } from "../../constants/status-codes";
import type { accessAndRefreshTokens } from "../../types/common-global-types.type";
import { invalidateCachedAuthUser } from "../../utils/auth-user-cache.util";
import { httpError } from "../../utils/http-error.util";
import { getEnv } from "../../utils/runtime-config.util";
import {
  signHrAccessToken,
  signHrRefreshToken,
} from "./token-signing.service";
import {
  PENDING_SESSION_TOKEN_TYPE,
  pendingSessionTokenPayloadSchema,
  refreshTokenPayloadSchema,
  verifyJwt,
} from "./verify-jwt.util";

export interface PendingSessionTokenPayload {
  _id: string;
  type: string;
  otp_required?: boolean;
  reason?: string;
  device_id?: string;
}

export interface PendingSessionGate {
  otpRequired: boolean;
  reason: string;
  deviceId: string;
}

export const generatePendingSessionToken = (
  userId: string,
  gate: PendingSessionGate
): string => {
  const options: SignOptions = {
    expiresIn: "10m" as StringValue,
  };
  return jwt.sign(
    {
      _id: userId,
      type: PENDING_SESSION_TOKEN_TYPE,
      otp_required: gate.otpRequired,
      reason: gate.reason,
      device_id: gate.deviceId,
    } as PendingSessionTokenPayload,
    getEnv("ACCESS_TOKEN_SECRET") || "",
    options
  );
};

const PENDING_SESSION_EXPIRED_CODE = "PENDING_SESSION_EXPIRED";

export const verifyPendingSessionToken = (
  token: string
): Promise<PendingSessionTokenPayload> =>
  Promise.resolve()
    .then(() =>
      verifyJwt(
        token,
        getEnv("ACCESS_TOKEN_SECRET"),
        pendingSessionTokenPayloadSchema
      )
    )
    .catch(() =>
      Promise.reject(
        httpError(
          "This sign-in request has expired. Sign in again to continue.",
          StatusCodes.BAD_REQUEST,
          PENDING_SESSION_EXPIRED_CODE
        )
      )
    );

interface RefreshTokenPayload {
  _id: string;
  session_id?: string | null;
}

interface RefreshRequest {
  cookies?: Record<string, string | undefined>;
}

export function extractRefreshToken(req: RefreshRequest): string | undefined {
  return req.cookies?.refresh_token;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return verifyJwt(
    token,
    getEnv("REFRESH_TOKEN_SECRET"),
    refreshTokenPayloadSchema
  );
}

export interface SessionUserDoc {
  _id: unknown;
  email?: string;
  refresh_token?: string | null;
  active_session_id?: string | null;
  save: (options?: SaveOptions) => Promise<unknown>;
}

export const generateAccessAndRefreshTokens = async (
  user: SessionUserDoc,
  options?: { preserveSessionId?: string | null }
): Promise<accessAndRefreshTokens> => {
  const sessionId = options?.preserveSessionId || randomUUID();
  const access_token = signHrAccessToken(user._id, user.email, sessionId);
  const refresh_token = signHrRefreshToken(user._id, sessionId);

  user.refresh_token = refresh_token;

  if ("active_session_id" in user) {
    const userId = String(user._id);
    const isClient = await isClientHrUser(userId);
    user.active_session_id = isClient ? null : sessionId;
    await setHrSessionTokens(user._id, refresh_token, user.active_session_id);
  }

  await invalidateCachedAuthUser(String(user._id));

  return {
    access_token,
    refresh_token,
  };
};

export function isLiveRefreshToken(token: unknown): boolean {
  if (typeof token !== "string" || token.length === 0) {
    return false;
  }
  try {
    verifyRefreshToken(token);
    return true;
  } catch {
    return false;
  }
}

export async function hasActiveSessionConflict(user: {
  _id: unknown;
  email?: string;
  active_session_id?: string | null;
}): Promise<boolean> {
  if (!user.active_session_id) {
    return false;
  }
  if (await isClientHrUser(String(user._id))) {
    return false;
  }
  const stored = await findUserLeanById(user._id, "refresh_token");
  return isLiveRefreshToken(stored?.refresh_token);
}
