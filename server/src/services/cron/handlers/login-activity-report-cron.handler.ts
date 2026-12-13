import {
  aggregateLoginActivity,
  countDistinctIpsBetween,
} from "@queries/login-activity.queries";
import { sendMail } from "@services/mail/mail-composer.util";
import { ADMIN_EMAIL } from "../../../constants/admin-email.constants";
import { istDayKey, previousIstDayWindow } from "../../../utils/ist-day.util";
import {
  completeCronJobLog,
  createCronJobLog,
  requireActiveCronJobForRun,
} from "../cron-manager-log-lifecycle.service";
import {
  buildLoginActivityReportHtml,
  summarizeLoginActivity,
} from "./login-activity-report-content.util";

async function sendLoginActivityReport(
  now: Date,
  pushLog: (message: string) => void
): Promise<unknown> {
  const { start, end } = previousIstDayWindow(now);
  const dayKey = istDayKey(start);
  pushLog(`Collecting login activity for ${dayKey} (IST)`);
  const rows = await aggregateLoginActivity(start, end);
  const totals = summarizeLoginActivity(
    rows,
    await countDistinctIpsBetween(start, end)
  );
  if (!ADMIN_EMAIL) {
    pushLog("No admin email configured; login activity report not sent");
    return { dayKey, totals, users: rows };
  }
  await sendMail({
    brand: "hirelens",
    toEmail: ADMIN_EMAIL,
    subject: `[HireLens] Login Activity Daily Report (${dayKey})`,
    contentHtml: buildLoginActivityReportHtml({ dayKey, rows, totals }),
  });
  pushLog(`Sent login activity report to ${ADMIN_EMAIL}`);
  return { dayKey, totals, users: rows };
}

export async function runLoginActivityReportCron(
  cronJobId: string
): Promise<void> {
  if (!(await requireActiveCronJobForRun(cronJobId))) {
    return;
  }
  const log = await createCronJobLog({
    cronJobId,
    triggeredBy: "cron_runner",
  });
  const logs: string[] = [];
  const pushLog = (message: string): void => {
    logs.push(`[${new Date().toISOString()}] ${message}\n`);
  };
  await sendLoginActivityReport(new Date(), pushLog).then(
    (summary) =>
      completeCronJobLog({
        logId: String(log._id),
        status: "success",
        summary,
        logs,
      }),
    (error: unknown) =>
      completeCronJobLog({
        logId: String(log._id),
        status: "failed",
        errorMessage: error instanceof Error ? error.message : String(error),
        logs,
      })
  );
}
