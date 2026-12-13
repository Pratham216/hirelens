import { findUserHrFirstName } from "@queries/user-hr.queries";
import { ADMIN_EMAIL } from "../../constants/admin-email.constants";
import { SESSION_SWITCH_OTP_SCOPE } from "../../constants/login-activity.constants";
import { StatusCodes } from "../../constants/status-codes";
import { ensureOtpCooldown } from "./auth-cooldown.service";
import type { LoginUserDoc } from "./login-user.service";
import { OtpService } from "./otp.service";
import { requireVerifiedUserByEmail } from "./session-lookup.service";
import {
  generateAccessAndRefreshTokens,
  hasActiveSessionConflict,
  type PendingSessionTokenPayload,
  verifyPendingSessionToken,
} from "./session-tokens.service";

export interface SessionSwitchFailure {
  failure: { status: number; message: string };
}

export function sessionSwitchOtpRecipients(userEmail: string): string[] {
  return [...new Set([userEmail, ADMIN_EMAIL].filter(Boolean))];
}

async function resolvePendingUser(
  pendingToken: string
): Promise<{ user: LoginUserDoc; payload: PendingSessionTokenPayload }> {
  const payload = await verifyPendingSessionToken(pendingToken);
  const user = (await requireVerifiedUserByEmail(payload._id)) as LoginUserDoc;
  return { user, payload };
}

function isOtpRequiredFor(payload: PendingSessionTokenPayload): boolean {
  return payload.otp_required === true;
}

export async function requestSessionSwitchOtp(
  pendingToken: string
): Promise<SessionSwitchFailure | { userId: string; email: string }> {
  const { user, payload } = await resolvePendingUser(pendingToken);
  if (!isOtpRequiredFor(payload)) {
    return {
      failure: {
        status: StatusCodes.NOT_FOUND,
        message: "No sign-in code is needed for this sign-in.",
      },
    };
  }
  const cooldown = await ensureOtpCooldown("session-switch", user.email);
  if (!cooldown.allowed) {
    return {
      failure: {
        status: StatusCodes.TOO_MANY_REQUESTS,
        message: `Please wait ${cooldown.ttl ?? 30} seconds before requesting another code.`,
      },
    };
  }
  const firstName = await findUserHrFirstName(user._id);
  await OtpService.createAndSendOtp(
    user.email,
    `HireLens sign-in code for ${user.email}`,
    {
      firstName,
      scope: SESSION_SWITCH_OTP_SCOPE,
      recipients: sessionSwitchOtpRecipients(user.email),
    }
  );
  return { userId: String(user._id), email: user.email };
}

export async function confirmSessionSwitch(input: {
  pendingToken: string;
  otp?: string;
  deviceId: string;
}): Promise<
  | SessionSwitchFailure
  | {
      user: LoginUserDoc;
      access_token: string;
      refresh_token: string;
      replacedSessionId: string | null;
      deviceVerified: boolean;
    }
> {
  const { user, payload } = await resolvePendingUser(input.pendingToken);
  if (payload.device_id && payload.device_id !== input.deviceId) {
    return {
      failure: {
        status: StatusCodes.BAD_REQUEST,
        message: "This sign-in request has expired. Sign in again to continue.",
      },
    };
  }
  const deviceVerified = isOtpRequiredFor(payload);
  if (deviceVerified) {
    if (!input.otp) {
      return {
        failure: {
          status: StatusCodes.BAD_REQUEST,
          message: "Enter the code we emailed you to continue.",
        },
      };
    }
    const check = await OtpService.verifyOtp(
      user.email,
      input.otp,
      SESSION_SWITCH_OTP_SCOPE
    );
    if (!check.success) {
      return {
        failure: {
          status: StatusCodes.BAD_REQUEST,
          message: check.error || "Invalid OTP",
        },
      };
    }
  }
  const replacedSessionId = (await hasActiveSessionConflict(user))
    ? (user.active_session_id ?? null)
    : null;
  const { access_token, refresh_token } =
    await generateAccessAndRefreshTokens(user);
  return {
    user,
    access_token,
    refresh_token,
    replacedSessionId,
    deviceVerified,
  };
}
