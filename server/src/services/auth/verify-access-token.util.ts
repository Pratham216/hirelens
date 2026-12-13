import { findUserPublicById } from "@queries/user.queries";
import { getEnv } from "@utils/runtime-config.util";
import jwt from "jsonwebtoken";
import { DAILY_SIGN_OUT_SESSION_ID } from "../../constants/login-activity.constants";
import { StatusCodes } from "../../constants/status-codes";
import type { AccessTokenPayload } from "../../types/middleware-auth-access-token-payload.type";
import type { VerifiedAccessTokenUser } from "../../types/verified-access-token-user.type";
import {
  getCachedAuthUser,
  setCachedAuthUser,
} from "../../utils/auth-user-cache.util";
import { findUserPublicAcrossBrands } from "./session-lookup.service";
import { accessTokenPayloadSchema, verifyJwt } from "./verify-jwt.util";

export class AccessTokenVerificationError extends Error {
  readonly statusCode: number;
  readonly code?: string;

  constructor(
    message: string,
    statusCode = StatusCodes.UNAUTHORIZED,
    code?: string
  ) {
    super(message);
    this.name = "AccessTokenVerificationError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function verifySignedToken(
  token: string,
  secret: string
): AccessTokenPayload {
  return jwt.verify(token, secret) as AccessTokenPayload;
}

export function decodeAccessToken(
  token: string
): AccessTokenPayload | AccessTokenVerificationError {
  try {
    const decoded = verifyJwt(
      token,
      getEnv("ACCESS_TOKEN_SECRET"),
      accessTokenPayloadSchema
    );
    const { session_id, ...rest } = decoded;
    return session_id ? { ...rest, session_id } : rest;
  } catch {
    return new AccessTokenVerificationError("Invalid or expired token");
  }
}

export interface SessionCheckInput {
  isHireLensUser: boolean;
  email?: string;
  activeSessionId: string | null;
  tokenSessionId?: string | null;
}

export function enforceSessionNotReplaced(
  input: SessionCheckInput
): AccessTokenVerificationError | null {
  if (!input.isHireLensUser) {
    return null;
  }
  if (!input.activeSessionId) {
    return null;
  }
  if (input.tokenSessionId === input.activeSessionId) {
    return null;
  }
  if (input.activeSessionId === DAILY_SIGN_OUT_SESSION_ID) {
    return new AccessTokenVerificationError(
      "Your session has ended. Sign in again to continue.",
      StatusCodes.UNAUTHORIZED,
      "session_ended"
    );
  }
  return new AccessTokenVerificationError(
    "This account was signed in on another device. Sign in again to continue.",
    StatusCodes.UNAUTHORIZED,
    "session_replaced"
  );
}

function shapeVerifiedUser(args: {
  userId: string;
  email: string;
  name?: string;
  isHireLensUser: boolean;
  userDocument: unknown;
}): VerifiedAccessTokenUser {
  return {
    _id: args.userId,
    email: args.email,
    name: args.name,
    isHireLensUser: args.isHireLensUser,
    userDocument: args.userDocument,
  };
}

export async function verifyAccessToken(
  token: string
): Promise<VerifiedAccessTokenUser> {
  const decodedToken = decodeAccessToken(token);
  if (decodedToken instanceof AccessTokenVerificationError) {
    return Promise.reject(decodedToken);
  }

  const cached = await getCachedAuthUser(decodedToken._id);
  if (cached) {
    const cachedSessionError = enforceSessionNotReplaced({
      isHireLensUser: cached.isHireLensUser,
      email: cached.email,
      activeSessionId: cached.activeSessionId,
      tokenSessionId: decodedToken.session_id,
    });
    if (cachedSessionError) {
      return Promise.reject(cachedSessionError);
    }
    return shapeVerifiedUser({
      userId: decodedToken._id,
      email: cached.email,
      name: cached.name ?? undefined,
      isHireLensUser: cached.isHireLensUser,
      userDocument: {
        _id: decodedToken._id,
        email: cached.email,
        name: cached.name ?? undefined,
      },
    });
  }

  const found = await findUserPublicAcrossBrands(decodedToken._id);
  const user =
    found.user ?? (await findUserPublicById(decodedToken._id).orFail());
  const isHireLensUser = found.brand === "hirelens" || found.brand === null;

  const userDoc = user as {
    email?: string;
    name?: string | null;
    active_session_id?: string | null;
  };
  const docName = userDoc.name ?? undefined;

  await setCachedAuthUser(decodedToken._id, {
    email: userDoc.email ?? decodedToken.email_id ?? decodedToken.email ?? "",
    name: docName,
    activeSessionId: userDoc.active_session_id ?? null,
    isHireLensUser,
  });

  const sessionError = enforceSessionNotReplaced({
    isHireLensUser,
    email: userDoc.email,
    activeSessionId: userDoc.active_session_id ?? null,
    tokenSessionId: decodedToken.session_id,
  });
  if (sessionError) {
    return Promise.reject(sessionError);
  }

  const userId = typeof user._id === "string" ? user._id : user._id.toString();
  const email =
    userDoc.email ?? decodedToken.email_id ?? decodedToken.email ?? "";

  return shapeVerifiedUser({
    userId,
    email,
    name: docName,
    isHireLensUser,
    userDocument: user,
  });
}

export function sessionIdOfAccessToken(token: string): string {
  const payload = decodeAccessToken(token);
  if (payload instanceof AccessTokenVerificationError) {
    return "";
  }
  return payload.session_id ?? "";
}
