import { randomBytes } from "node:crypto";
import {
  findUserByEmailOrId,
  updateRecruiterUserById,
} from "@queries/user.queries";
import { OAuth2Client, type TokenPayload } from "google-auth-library";
import { StatusCodes } from "../../constants/status-codes";
import { logger } from "../../utils/logger";
import { getEnv } from "../../utils/runtime-config.util";
import type { LoginUserResult } from "./login-user.service";
import { generateAccessAndRefreshTokens } from "./session-tokens.service";
import { resolveSignInGate } from "./sign-in-gate.service";
import { UserService } from "./user.service";

const googleClient = new OAuth2Client();

function failure(status: number, message: string): LoginUserResult {
  return { failure: { status, message } };
}

async function verifyGoogleCredential(
  credential: string,
  clientId: string
): Promise<TokenPayload | null> {
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    return ticket.getPayload() ?? null;
  } catch (error) {
    logger.warn("[google-login] token verification failed", {
      reason: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

/**
 * Checks an OAuth access token from Google's popup sign-in: it must have been
 * issued to our client, then we read the person's profile with it.
 */
async function verifyGoogleAccessToken(
  accessToken: string,
  clientId: string
): Promise<TokenPayload | null> {
  try {
    const info = await googleClient.getTokenInfo(accessToken);
    if (info.aud !== clientId && info.azp !== clientId) {
      logger.warn("[google-login] access token issued to another client");
      return null;
    }
    const res = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      return null;
    }
    const profile = (await res.json()) as Partial<TokenPayload>;
    if (!profile.sub || profile.sub !== info.sub) {
      return null;
    }
    return profile as TokenPayload;
  } catch (error) {
    logger.warn("[google-login] access token verification failed", {
      reason: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

async function findUserByGoogleEmail(email: string) {
  return (
    (await findUserByEmailOrId(email)) ??
    (await findUserByEmailOrId(email.toLowerCase()))
  );
}

/** Creates a HireLens account for a first-time Google user. */
async function createGoogleUser(payload: TokenPayload, email: string) {
  const fallbackName = email.split("@")[0] ?? "User";
  const created = await UserService.saveUser({
    email,
    // Google users sign in with Google; this random password is never shown.
    password: randomBytes(32).toString("hex"),
    firstName: payload.given_name?.trim() || payload.name?.trim() || fallbackName,
    lastName: payload.family_name?.trim() || "",
  });
  if (!created) {
    return null;
  }
  await updateRecruiterUserById(String(created._id), { is_verified: true });
  return findUserByGoogleEmail(email);
}

export async function loginWithGoogle(input: {
  credential?: string;
  accessToken?: string;
  deviceId: string;
}): Promise<LoginUserResult & { isNewUser?: boolean }> {
  const clientId = getEnv("GOOGLE_CLIENT_ID");
  if (!clientId) {
    return failure(
      StatusCodes.SERVICE_UNAVAILABLE,
      "Google sign-in isn't set up yet."
    );
  }

  const payload = input.credential
    ? await verifyGoogleCredential(input.credential, clientId)
    : input.accessToken
      ? await verifyGoogleAccessToken(input.accessToken, clientId)
      : null;
  if (!payload?.email) {
    return failure(
      StatusCodes.UNAUTHORIZED,
      "Google sign-in failed. Please try again."
    );
  }
  if (payload.email_verified !== true) {
    return failure(
      StatusCodes.UNAUTHORIZED,
      "Your Google account email isn't verified."
    );
  }

  const email = payload.email.trim();
  let user = await findUserByGoogleEmail(email);
  let isNewUser = false;
  if (user) {
    if (user.is_verified === false) {
      // Google has confirmed the person owns this email.
      await updateRecruiterUserById(String(user._id), { is_verified: true });
      user.is_verified = true;
    }
  } else {
    user = await createGoogleUser(payload, email.toLowerCase());
    isNewUser = true;
  }
  if (!user) {
    return failure(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Couldn't create your account. Please try again."
    );
  }

  const gate = await resolveSignInGate(user, input.deviceId);
  if (gate) {
    return { conflict: user._id.toString(), email: user.email, gate };
  }

  const { access_token, refresh_token } =
    await generateAccessAndRefreshTokens(user);
  return { user, access_token, refresh_token, isNewUser };
}
