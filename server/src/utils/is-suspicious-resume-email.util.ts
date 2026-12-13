import { getBadEmailReason } from "./get-bad-email-reason.util";

export function isSuspiciousResumeEmail(
  email: string | null | undefined
): boolean {
  return getBadEmailReason(email) !== null;
}
