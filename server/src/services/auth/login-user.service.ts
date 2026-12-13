import {
  findUserByEmailOrId,
  findUserDocById,
  updateRecruiterUserById,
} from "@queries/user.queries";
import type { UserTypes } from "../../types/common-imodels-i-user.type";
import { hashPassword } from "../../utils/password.util";
import { OtpService } from "./otp.service";
import { StatusCodes } from "../../constants/status-codes";
import {
  clearLoginFailures,
  isLoginLocked,
  LOGIN_LOCKED_MESSAGE,
  recordLoginFailure,
} from "./session-auth-guard.service";
import { verifyUserPassword } from "./session-lookup.service";
import {
  generateAccessAndRefreshTokens,
  verifyRefreshToken,
} from "./session-tokens.service";
import { resolveSignInGate, type SignInGate } from "./sign-in-gate.service";
import { UserService } from "./user.service";
import type { AccessTokenVerificationError } from "./verify-access-token.util";
import { enforceSessionNotReplaced } from "./verify-access-token.util";

export type LoginUserDoc = NonNullable<
  Awaited<ReturnType<typeof findUserByEmailOrId>>
>;

export type LoginUserResult =
  | { conflict: string; email: string; gate: SignInGate }
  | {
      user: LoginUserDoc;
      access_token: string;
      refresh_token: string;
    }
  | { failure: { status: number; message: string } };

/** A new (or still unverified) email: account set up, 4-digit code sent. */
export type PasswordLoginResult = LoginUserResult | { otpSent: string };

/** First name for an email-only sign-up, e.g. "jane.doe@x.com" → "Jane". */
function nameFromEmail(email: string): string {
  const local = email.split("@")[0]?.split(/[._+-]/)[0] ?? "";
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "User";
}

async function startNewAccount(
  email: string,
  password: string
): Promise<PasswordLoginResult> {
  const firstName = nameFromEmail(email);
  const created = await UserService.saveUser({
    email,
    password,
    firstName,
    lastName: "",
  } as UserTypes);
  if (!created) {
    return {
      failure: {
        status: StatusCodes.INTERNAL_SERVER_ERROR,
        message: "Couldn't create your account. Please try again.",
      },
    };
  }
  await OtpService.createAndSendOtp(email, "Verify Email OTP", {
    firstName,
    isSignup: true,
  });
  return { otpSent: email };
}

/**
 * One form for sign in and sign up:
 * - known email + right password → signed in
 * - known email + wrong password → "Wrong password"
 * - new email → account created with that password, 4-digit code sent
 */
export async function loginUser(input: {
  email: string;
  password: string;
  deviceId: string;
}): Promise<PasswordLoginResult> {
  const { password, deviceId } = input;
  const email = input.email.trim();

  if (await isLoginLocked(email)) {
    return {
      failure: {
        status: StatusCodes.TOO_MANY_REQUESTS,
        message: LOGIN_LOCKED_MESSAGE,
      },
    };
  }
  const user = await findUserByEmailOrId(email);
  if (!user) {
    return startNewAccount(email, password);
  }

  if (user.is_verified === false) {
    // Nobody has proved they own this email yet, so the latest password wins
    // and a fresh code goes out.
    await updateRecruiterUserById(String(user._id), {
      password: await hashPassword(password),
    });
    await OtpService.createAndSendOtp(email, "Verify Email OTP", {
      isSignup: true,
    });
    return { otpSent: email };
  }

  if (!(await verifyUserPassword(user, password))) {
    await recordLoginFailure(email);
    return {
      failure: {
        status: StatusCodes.UNAUTHORIZED,
        message: "Wrong password. Please try again.",
      },
    };
  }

  const gate = await resolveSignInGate(user, deviceId);
  if (gate) {
    return { conflict: user._id.toString(), email: user.email, gate };
  }

  const { refresh_token, access_token } =
    await generateAccessAndRefreshTokens(user);
  await clearLoginFailures(email);

  return { user, access_token, refresh_token };
}

export type RefreshSessionResult =
  | {
      tokens: {
        access_token: string;
        refresh_token: string;
      };
    }
  | { failure: { status: number; message: string } }
  | { replaced: AccessTokenVerificationError };

export async function refreshSession(
  incomingToken: string
): Promise<RefreshSessionResult> {
  const payload = verifyRefreshToken(incomingToken);
  const user = await findUserDocById(payload._id, "+refresh_token").orFail();
  const sessionUser = user as {
    email?: string;
    refresh_token?: string | null;
    active_session_id?: string | null;
  };
  const replaced = payload.session_id
    ? enforceSessionNotReplaced({
        isHireLensUser: "active_session_id" in user,
        email: sessionUser.email,
        activeSessionId: sessionUser.active_session_id ?? null,
        tokenSessionId: payload.session_id,
      })
    : null;
  if (replaced) {
    return { replaced };
  }
  const storedRefreshToken = sessionUser.refresh_token;
  if (storedRefreshToken !== incomingToken) {
    return {
      failure: {
        status: StatusCodes.UNAUTHORIZED,
        message: "Session expired. Sign in again to continue.",
      },
    };
  }
  const preserveSessionId =
    "active_session_id" in user &&
    typeof user.active_session_id === "string" &&
    user.active_session_id !== ""
      ? user.active_session_id
      : null;
  const tokens = await generateAccessAndRefreshTokens(user, {
    preserveSessionId,
  });
  return { tokens };
}
