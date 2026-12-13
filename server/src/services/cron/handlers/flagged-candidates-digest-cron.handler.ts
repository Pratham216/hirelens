import {
  findPendingFlaggedCandidateLogs,
  markFlaggedCandidateLogsEmailed,
} from "@queries/engagement-flags.queries";
import { sendMail } from "@services/mail/mail-composer.util";
import { isLocalEnv } from "@utils/app-env";
import { getEnv } from "@utils/runtime-config.util";
import {
  completeCronJobLog,
  createCronJobLog,
  requireActiveCronJobForRun,
} from "../cron-manager-log-lifecycle.service";
import { buildDigestEmailContent } from "./flagged-candidates-digest-content.util";
import { ADMIN_EMAIL } from "../../../constants/admin-email.constants";

const RECIPIENT_EMAIL = ADMIN_EMAIL;

function resolveDigestApiBaseUrl(): string {
  const backendUrl = getEnv("BACKEND_URL");
  if (backendUrl) {
    return backendUrl;
  }
  if (isLocalEnv) {
    const port = getEnv("PORT") || 8000;
    return `http://localhost:${port}`;
  }
  return "";
}

export async function runFlaggedCandidatesDigestCron(
  cronJobId: string
): Promise<void> {
  const job = await requireActiveCronJobForRun(cronJobId);
  if (!job) {
    return;
  }
  const log = await createCronJobLog({
    cronJobId,
    triggeredBy: "cron_runner",
  });
  const logId = String(log._id);
  const logs: string[] = [];
  const pushLog = (message: string): void => {
    logs.push(`[${new Date().toISOString()}] ${message}\n`);
  };
  pushLog(`Flagged Candidates Digest cron started for job ${cronJobId}`);
  const sendDigest = async (): Promise<void> => {
    const pendingLogs = await findPendingFlaggedCandidateLogs();
    if (pendingLogs.length === 0) {
      pushLog(
        "No pending flagged candidates found in the last 24h window. Skipping email notification as configured."
      );
      await completeCronJobLog({
        logId,
        status: "success",
        summary: { message: "No pending flagged candidates; email skipped." },
        logs,
      });
      return;
    }
    pushLog(
      `Found ${pendingLogs.length} pending flagged candidate(s). Constructing HTML digest email...`
    );
    if (!RECIPIENT_EMAIL) {
      pushLog("No admin email configured; flagged-candidates digest not sent");
      return;
    }
    const subject = `[Daily Digest] Flagged Candidates Report (${pendingLogs.length} flagged)`;
    const apiBaseUrl = resolveDigestApiBaseUrl();
    pushLog(`Resolving ops digest links against ${apiBaseUrl}`);
    const contentHtml = await buildDigestEmailContent(pendingLogs, apiBaseUrl);
    pushLog(`Sending digest email to ${RECIPIENT_EMAIL}...`);
    await sendMail({
      brand: "hirelens",
      toEmail: RECIPIENT_EMAIL,
      subject,
      contentHtml,
    });
    pushLog(`Successfully sent digest email to ${RECIPIENT_EMAIL}`);
    const now = new Date();
    const logIds = pendingLogs.map((item) => item._id);
    await markFlaggedCandidateLogsEmailed(logIds, now);
    pushLog(
      `Marked ${pendingLogs.length} flagged candidate log records as emailSent = true.`
    );
    await completeCronJobLog({
      logId,
      status: "success",
      summary: {
        recipient: RECIPIENT_EMAIL,
        totalFlaggedCandidates: pendingLogs.length,
        processedIds: logIds,
      },
      logs,
    });
  };
  const settled = await sendDigest().then(
    () => ({ ok: true as const }),
    (error: unknown) => ({ ok: false as const, error })
  );
  if (settled.ok) {
    return;
  }
  const errorMsg =
    settled.error instanceof Error
      ? settled.error.message
      : "Unknown error in flagged candidates digest cron";
  pushLog(`Flagged Candidates Digest cron failed: ${errorMsg}`);
  await completeCronJobLog({
    logId,
    status: "failed",
    errorMessage: errorMsg,
    logs,
  });
}
