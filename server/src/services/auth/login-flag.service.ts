import {
  claimDailyFlag,
  countSignInsSince,
  findDailySignInFlagThreshold,
  findDistinctSignInIpsSince,
} from "@queries/login-activity.queries";
import { sendMail } from "@services/mail/mail-composer.util";
import { escapeEmailHtml } from "@utils/escape-html.util";
import { ADMIN_EMAIL } from "../../constants/admin-email.constants";
import { DEFAULT_DAILY_SIGN_IN_FLAG_THRESHOLD } from "../../constants/login-activity.constants";
import { istDayKey, istDayStart } from "../../utils/ist-day.util";

export async function resolveDailySignInFlagThreshold(): Promise<number> {
  const stored = await findDailySignInFlagThreshold();
  return stored && stored > 0 ? stored : DEFAULT_DAILY_SIGN_IN_FLAG_THRESHOLD;
}

export function isAbnormalSignInCount(
  count: number,
  threshold: number
): boolean {
  return count >= threshold;
}

export function buildSignInFlagEmail(input: {
  email: string;
  signIns: number;
  threshold: number;
  dayKey: string;
  ips: string[];
}): string {
  const ipList = input.ips.length
    ? input.ips.map((ip) => `<li>${escapeEmailHtml(ip)}</li>`).join("")
    : "<li>None recorded</li>";
  return `
    <div style="max-width: 640px;">
      <h2 style="color: #DC2626;">Abnormal sign-in activity</h2>
      <p><strong>Account:</strong> ${escapeEmailHtml(input.email)}</p>
      <p><strong>Day (IST):</strong> ${input.dayKey}</p>
      <p><strong>Sign-ins today:</strong> ${input.signIns} (threshold ${input.threshold})</p>
      <p><strong>Distinct sign-in IPs today:</strong> ${input.ips.length}</p>
      <ul>${ipList}</ul>
    </div>
  `;
}

export async function flagAbnormalSignIns(input: {
  userId: string;
  email: string;
  at: Date;
}): Promise<boolean> {
  const threshold = await resolveDailySignInFlagThreshold();
  const since = istDayStart(input.at);
  const signIns = await countSignInsSince(input.userId, since);
  if (!isAbnormalSignInCount(signIns, threshold)) {
    return false;
  }
  const dayKey = istDayKey(input.at);
  if (!(await claimDailyFlag(input.userId, dayKey))) {
    return false;
  }
  const ips = await findDistinctSignInIpsSince(input.userId, since);
  if (!ADMIN_EMAIL) {
    return true;
  }
  await sendMail({
    brand: "hirelens",
    toEmail: ADMIN_EMAIL,
    subject: `[HireLens] Abnormal sign-in activity: ${input.email}`,
    contentHtml: buildSignInFlagEmail({
      email: input.email,
      signIns,
      threshold,
      dayKey,
      ips,
    }),
  });
  return true;
}
