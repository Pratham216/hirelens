import { markUserVerifiedById } from "@queries/user.queries";
import { StatusCodes } from "../../constants/status-codes";

import { sanitizeUser } from "../../utils/sanitize-user.util";
import { OtpService } from "./otp.service";
import { type AuthBrand, requireUserByEmail } from "./session-lookup.service";
import { generateAccessAndRefreshTokens } from "./session-tokens.service";
import { resolveSignInGate, type SignInGate } from "./sign-in-gate.service";

export interface VerifyOtpLoginInput {
  email: string;
  otp: string;
  brand: AuthBrand;
  isForgotPassword?: boolean;
  deviceId?: string;
}

export type VerifyOtpLoginResult =
  | { kind: "forgot-password" }
  | { kind: "conflict"; userId: string; gate: SignInGate }
  | {
      kind: "ok";
      user: Record<string, unknown>;
      access_token: string;
      refresh_token: string;
    }
  | { kind: "failure"; status: number; message: string };

export async function verifyOtpLogin(
  input: VerifyOtpLoginInput
): Promise<VerifyOtpLoginResult> {
  const { email, otp, isForgotPassword } = input;
  const user = await requireUserByEmail(email);

  const otpResult = await OtpService.verifyOtp(email, otp);
  if (!otpResult.success) {
    return {
      kind: "failure",
      status: StatusCodes.BAD_REQUEST,
      message: otpResult.error || "Invalid OTP",
    };
  }

  if (isForgotPassword) {
    return { kind: "forgot-password" };
  }

  await markUserVerifiedById(user._id);

  const gate = await resolveSignInGate(user, input.deviceId ?? "");
  if (gate) {
    return { kind: "conflict", userId: user._id.toString(), gate };
  }

  const { access_token, refresh_token } =
    await generateAccessAndRefreshTokens(user);

  return {
    kind: "ok",
    user: sanitizeUser(user) as Record<string, unknown>,
    access_token,
    refresh_token,
  };
}
