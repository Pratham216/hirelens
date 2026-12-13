import { StatusCodes } from "../../constants/status-codes";
import { httpError } from "../../utils/http-error.util";
import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { RateLimiter } from "../../utils/rate-limiter.util";

export type OtpCooldownScope =
  | "forgot"
  | "resend"
  | "contact-sales"
  | "session-switch";

const OTP_COOLDOWNS: Record<
  OtpCooldownScope,
  { seconds: number; keyPrefix: string }
> = {
  forgot: { seconds: 60, keyPrefix: "rate_limit:otp:forgot" },
  resend: { seconds: 30, keyPrefix: "rate_limit:otp:resend" },
  "contact-sales": { seconds: 60, keyPrefix: "rate_limit:contact_sales" },
  "session-switch": { seconds: 30, keyPrefix: "rate_limit:otp:session_switch" },
};

function normalizeCooldownKey(value: string): string {
  return normalizeEmailLower(value);
}

export function ensureOtpCooldown(
  scope: OtpCooldownScope,
  emailOrId: string
): Promise<{ allowed: boolean; ttl?: number }> {
  const { seconds, keyPrefix } = OTP_COOLDOWNS[scope];
  const normalized = normalizeCooldownKey(emailOrId);
  return RateLimiter.checkAndSetRateLimit(
    `${keyPrefix}:${normalized}`,
    seconds
  );
}

export async function requireOtpCooldown(
  scope: OtpCooldownScope,
  emailOrId: string
): Promise<void> {
  const cooldown = await ensureOtpCooldown(scope, emailOrId);
  if (cooldown.allowed) {
    return;
  }
  return Promise.reject(
    httpError(
      `Please wait ${cooldown.ttl ?? OTP_COOLDOWNS[scope].seconds} seconds before trying again.`,
      StatusCodes.TOO_MANY_REQUESTS,
      "COOLDOWN_ACTIVE"
    )
  );
}
