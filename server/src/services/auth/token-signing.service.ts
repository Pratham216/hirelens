import jwt, { type SignOptions } from "jsonwebtoken";
import type { StringValue } from "ms";
import { getEnv } from "../../utils/runtime-config.util";

export function signHrAccessToken(
  userId: unknown,
  email?: string,
  sessionId?: string
): string {
  const options: SignOptions = {
    expiresIn: (getEnv("ACCESS_TOKEN_EXPIRY") || "1h") as StringValue,
  };
  return jwt.sign(
    {
      _id: userId,
      email_id: email,
      session_id: sessionId,
    },
    getEnv("ACCESS_TOKEN_SECRET") || "",
    options
  );
}

export function signHrRefreshToken(
  userId: unknown,
  sessionId?: string
): string {
  const options: SignOptions = {
    expiresIn: (getEnv("REFRESH_TOKEN_EXPIRY") || "7d") as StringValue,
  };
  return jwt.sign(
    {
      _id: userId,
      session_id: sessionId,
    },
    getEnv("REFRESH_TOKEN_SECRET") || "",
    options
  );
}

