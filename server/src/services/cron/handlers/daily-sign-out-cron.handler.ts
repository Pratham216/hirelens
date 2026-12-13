import { signOutAllRecruiters } from "@services/auth/daily-sign-out.service";
import {
  completeCronJobLog,
  createCronJobLog,
  requireActiveCronJobForRun,
} from "../cron-manager-log-lifecycle.service";

export async function runDailySignOutCron(cronJobId: string): Promise<void> {
  if (!(await requireActiveCronJobForRun(cronJobId))) {
    return;
  }
  const log = await createCronJobLog({
    cronJobId,
    triggeredBy: "cron_runner",
  });
  const logs: string[] = [];
  await signOutAllRecruiters().then(
    (summary) => {
      logs.push(
        `[${new Date().toISOString()}] Signed out ${summary.signedOut} recruiter sessions\n`
      );
      return completeCronJobLog({
        logId: String(log._id),
        status: "success",
        summary,
        logs,
      });
    },
    (error: unknown) =>
      completeCronJobLog({
        logId: String(log._id),
        status: "failed",
        errorMessage: error instanceof Error ? error.message : String(error),
        logs,
      })
  );
}
