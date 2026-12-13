import { roleWindows } from "./find-near-role.util";
import {
  type DurationYearsMonths,
  parseDurationPhrase,
} from "./parse-duration-phrase.util";

interface ExperienceLike {
  Title?: string | null;
  Company?: string | null;
  Timeline?: { Start?: string | null; End?: string | null } | null;
  Duration?: DurationYearsMonths | string | null;
}

const hasUsableDuration = (duration: ExperienceLike["Duration"]): boolean => {
  if (!duration || typeof duration === "string") {
    return false;
  }
  return duration.years > 0 || duration.month > 0;
};

const findDurationNearRole = (
  rawText: string,
  title: string | null | undefined,
  company: string | null | undefined
): DurationYearsMonths | null => {
  for (const windowText of roleWindows(rawText, title, company)) {
    const parsed = parseDurationPhrase(windowText);
    if (parsed) {
      return parsed;
    }
  }

  return null;
};

export const enrichExperienceDurationFromRawText = (
  items: ExperienceLike[],
  rawText: string | null | undefined
): void => {
  if (!(rawText?.trim() && Array.isArray(items))) {
    return;
  }

  for (const item of items) {
    if (item.Timeline?.Start) {
      continue;
    }
    if (hasUsableDuration(item.Duration)) {
      continue;
    }

    const duration = findDurationNearRole(rawText, item.Title, item.Company);
    if (duration) {
      item.Duration = duration;
    }
  }
};
