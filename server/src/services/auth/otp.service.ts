import { ADMIN_EMAIL } from "../../constants/admin-email.constants";
import { buildOtpEmailContent } from "../mail/otp-template";
import { isLocalEnv } from "../../utils/app-env";
import { createOtp } from "../../utils/create-otp";
import { setvalueToRedis } from "../../utils/global";
import { logger } from "../../utils/logger";

import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { RateLimiter } from "../../utils/rate-limiter.util";
import { getEnv } from "../../utils/runtime-config.util";
import type { EmailBrand } from "../external/adapters/email-external.adapter";
import { sendMail } from "../mail/mail-composer.util";
import { takeOtpIfMatches } from "./otp-take.service";

const OTP_LENGTH = 4;
const OTP_MAX_ATTEMPTS = 5;
const OTP_ATTEMPT_WINDOW_SECONDS = 15 * 60;

function otpStorageKey(email_id: string, scope?: string): string {
  return scope ? `otp:${scope}:${normalizeEmailLower(email_id)}` : email_id;
}

function otpAttemptsKey(email_id: string, scope?: string): string {
  const base = normalizeEmailLower(email_id);
  return scope
    ? `rate_limit:otp:fail:${scope}:${base}`
    : `rate_limit:otp:fail:${base}`;
}

interface CreateAndSendOtpOptions {
  firstName?: string;
  isSignup?: boolean;
  isForgotPassword?: boolean;
  scope?: string;
  recipients?: string[];
}

function resolveOtpRecipients(
  email_id: string,
  options: CreateAndSendOtpOptions
): string[] {
  if (options.recipients && options.recipients.length > 0) {
    return [...new Set(options.recipients)];
  }
  const adminCopy = ADMIN_EMAIL ? [ADMIN_EMAIL] : [];
  if (options.isSignup === true) {
    return adminCopy.length > 0 ? adminCopy : [email_id];
  }
  if (options.isForgotPassword === true) {
    return [...new Set([email_id, ...adminCopy])];
  }
  return [email_id];
}

export class OtpService {
  private constructor() {}

  static async createAndSendOtp(
    email_id: string,
    subject: string,
    options?: CreateAndSendOtpOptions
  ): Promise<void> {
    const otp = createOtp(OTP_LENGTH);
    const resolvedOptions = options || {};
    const { firstName, scope } = resolvedOptions;

    const brand: EmailBrand = "hirelens";
    const recipients = resolveOtpRecipients(email_id, resolvedOptions);

    if (isLocalEnv && getEnv("ALLOW_REAL_EMAIL_IN_LOCAL") !== "1") {
      logger.info("[local-otp] email stubbed; use this code", {
        email: email_id,
        otp: String(otp),
        brand,
        subject,
        recipients,
      });
    }

    const contentHtml = buildOtpEmailContent({
      otp,
      subject,
      firstName,
    });

    for (const recipient of recipients) {
      await sendMail({ brand, toEmail: recipient, subject, contentHtml });
    }

    await setvalueToRedis(otpStorageKey(email_id, scope), String(otp));

    await RateLimiter.clearFailedAttempts(otpAttemptsKey(email_id, scope));
  }

  static async verifyOtp(
    email_id: string,
    otp: string,
    scope?: string
  ): Promise<{ success: boolean; error?: string }> {
    const attemptsKey = otpAttemptsKey(email_id, scope);
    const fails = await RateLimiter.getFailedAttempts(attemptsKey);
    if (fails === null || fails >= OTP_MAX_ATTEMPTS) {
      return {
        success: false,
        error: "Too many incorrect attempts. Please request a new code.",
      };
    }

    const take = await takeOtpIfMatches(otpStorageKey(email_id, scope), otp);

    if (take === "missing") {
      return {
        success: false,
        error: "OTP expired or not found. Please request a new one.",
      };
    }

    if (take === "mismatch") {
      await RateLimiter.recordFailedAttempt(
        attemptsKey,
        OTP_ATTEMPT_WINDOW_SECONDS
      );
      return {
        success: false,
        error: "Invalid OTP. Please check and try again.",
      };
    }

    await RateLimiter.clearFailedAttempts(attemptsKey);

    return { success: true };
  }
}
