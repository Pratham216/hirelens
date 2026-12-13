import ms, { type StringValue } from "ms";
import type { accessAndRefreshTokens } from "../../types/common-global-types.type";
import type { CookieOptionsShape } from "../../utils/cookies-options";
import {
  accessTokenCookieOptions,
  refreshTokenCookieOptions,
} from "../../utils/cookies-options";
import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { RateLimiter } from "../../utils/rate-limiter.util";
import { getEnv } from "../../utils/runtime-config.util";

interface GuardRequest {
  header(name: string): string | string[] | undefined;
  cookies?: Record<string, string | undefined>;
}

interface CookieWriter {
  cookie(
    name: string,
    value: string,
    options?: CookieOptionsShape
  ): CookieWriter;
  clearCookie(name: string, options?: CookieOptionsShape): CookieWriter;
}

export function extractAccessToken(req: GuardRequest): string | undefined {
  const rawHeader = req.header("Authorization");
  const authorizationHeader = Array.isArray(rawHeader)
    ? rawHeader[0]
    : rawHeader;
  const bearerToken =
    authorizationHeader?.startsWith("Bearer ") === true
      ? authorizationHeader?.slice(7)
      : undefined;
  const cookies = req.cookies;
  return bearerToken || cookies?.access_token;
}

const MAX_FAILED_LOGINS = 5;
const LOGIN_LOCK_WINDOW_SECONDS = 15 * 60;

function loginFailuresKey(email: string): string {
  return `rate_limit:login:fail:${normalizeEmailLower(email)}`;
}

export async function isLoginLocked(email: string): Promise<boolean> {
  const count = await RateLimiter.getFailedAttempts(loginFailuresKey(email));
  return count >= MAX_FAILED_LOGINS;
}

export const LOGIN_LOCKED_MESSAGE =
  "Too many failed sign-in attempts. Please try again in 15 minutes.";

export async function recordLoginFailure(email: string): Promise<boolean> {
  await RateLimiter.recordFailedAttempt(
    loginFailuresKey(email),
    LOGIN_LOCK_WINDOW_SECONDS
  );
  return true;
}

export async function clearLoginFailures(email: string): Promise<boolean> {
  await RateLimiter.clearFailedAttempts(loginFailuresKey(email));
  return true;
}

const DEFAULT_LOGIN_LIFETIME = "7d";

export function resolveAuthCookieMaxAgeMs(): number {
  const configured = getEnv("REFRESH_TOKEN_EXPIRY") || DEFAULT_LOGIN_LIFETIME;
  const parsed = ms(configured as StringValue);
  if (typeof parsed === "number" && parsed > 0) {
    return parsed;
  }
  return ms(DEFAULT_LOGIN_LIFETIME);
}

export function issueAuthCookies(
  res: CookieWriter,
  tokens: accessAndRefreshTokens
): boolean {
  const maxAge = resolveAuthCookieMaxAgeMs();
  res
    .cookie("access_token", tokens.access_token, {
      ...accessTokenCookieOptions,
      maxAge,
    })
    .cookie("refresh_token", tokens.refresh_token, {
      ...refreshTokenCookieOptions,
      maxAge,
    });
  return true;
}

export function clearAuthCookies(res: CookieWriter): boolean {
  res
    .clearCookie("access_token", accessTokenCookieOptions)
    .clearCookie("refresh_token", refreshTokenCookieOptions);
  return true;
}
