import { findUserHrFirstName } from "@queries/user-hr.queries";
import { requireOtpCooldown } from "./auth-cooldown.service";
import { OtpService } from "./otp.service";
import { requireUserByEmail } from "./session-lookup.service";

export async function requestForgotOtp(email: string): Promise<void> {
  const user = await requireUserByEmail(email);
  await requireOtpCooldown("forgot", email);
  const firstName = await findUserHrFirstName(user._id);
  await OtpService.createAndSendOtp(email, "Forgot Password OTP", {
    firstName,
    isForgotPassword: true,
  });
}

export async function requestResendOtp(
  email: string,
  isForgotPassword: boolean
): Promise<string> {
  const user = await requireUserByEmail(email);
  await requireOtpCooldown("resend", email);
  const firstName = await findUserHrFirstName(user._id);
  const subject = isForgotPassword ? "Forgot Password OTP" : "Verify Email OTP";
  await OtpService.createAndSendOtp(email, subject, {
    firstName,
    isForgotPassword,
    isSignup: !isForgotPassword,
  });
  return subject;
}


