import type { CronHandlerKey } from "./cron-manager.service";
import { runDailySignOutCron } from "./handlers/daily-sign-out-cron.handler";
import { runFlaggedCandidatesDigestCron } from "./handlers/flagged-candidates-digest-cron.handler";
import { runLoginActivityReportCron } from "./handlers/login-activity-report-cron.handler";

export type CronHandler = (cronJobId: string) => Promise<void>;

export const CRON_HANDLERS: Record<CronHandlerKey, CronHandler> = {
  flagged_candidates_digest: runFlaggedCandidatesDigestCron,
  login_activity_daily_report: runLoginActivityReportCron,
  daily_sign_out: runDailySignOutCron,
};
