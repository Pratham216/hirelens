import cronParser from "cron-parser";

const CRON_SCHEDULE_REGEX = /^(\S+\s+){4,5}\S+$/;

export function computeNextCronRun(schedule: string): Date | null {
  if (!CRON_SCHEDULE_REGEX.test(schedule.trim())) {
    return null;
  }
  return cronParser.parse(schedule, { tz: "Asia/Kolkata" }).next().toDate();
}
