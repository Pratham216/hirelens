const MONTH_NAME = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
const DATE_RANGE_IN_TEXT_REGEX = new RegExp(
  `${MONTH_NAME}\\s+\\d{4}\\s*[-–—]\\s*(?:${MONTH_NAME}\\s+)?\\d{4}|` +
    `${MONTH_NAME}\\s+\\d{4}\\s*[-–—]\\s*(?:present|current|now)|` +
    "\\d{1,2}[/.-]\\d{4}\\s*[-–—]\\s*\\d{1,2}[/.-]\\d{4}|" +
    "\\b\\d{4}\\s*[-–—]\\s*\\d{4}\\b",
  "gi"
);

interface ExperienceLike {
  Timeline?: { Start?: string | null; End?: string | null } | null;
}

interface ParsedResumeLike {
  resume?: {
    WorkExperience?: ExperienceLike[];
    Internships?: ExperienceLike[];
  };
}

type BrokenTimelineReason =
  | "missing_start_with_dates_in_rawtext"
  | "shared_timeline_across_roles";

export interface BrokenTimelineDiagnostics {
  broken: boolean;
  brokenReasons: BrokenTimelineReason[];
  missingStartCount: number;
  totalRoles: number;
  dateRangesInRawText: number;
  sharedTimelineCount: number;
}

const getRoles = (result: ParsedResumeLike): ExperienceLike[] => [
  ...(result.resume?.WorkExperience ?? []),
  ...(result.resume?.Internships ?? []),
];

const countDateRangesInText = (rawText: string): number => {
  const matches = rawText.match(DATE_RANGE_IN_TEXT_REGEX);
  return matches?.length ?? 0;
};

const countMissingTimelineRoles = (roles: ExperienceLike[]): number =>
  roles.filter((role) => !role.Timeline?.Start).length;

const YEAR_ONLY_VALUE_REGEX = /^\d{4}$/;

function isYearOnlyTimelineValue(value: string | null | undefined): boolean {
  return typeof value === "string" && YEAR_ONLY_VALUE_REGEX.test(value.trim());
}

function isYearOnlySharedTimelineAcrossRoles(roles: ExperienceLike[]): boolean {
  const withStart = roles.filter((role) => role.Timeline?.Start);
  if (withStart.length < 2) {
    return false;
  }

  const counts = new Map<string, number>();
  for (const role of withStart) {
    const key = `${String(role.Timeline?.Start ?? "")
      .trim()
      .toLowerCase()}|${String(role.Timeline?.End ?? "")
      .trim()
      .toLowerCase()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  for (const [key, count] of counts.entries()) {
    if (count < 2) {
      continue;
    }
    const [start, end] = key.split("|");
    if (
      isYearOnlyTimelineValue(start) &&
      (end === "" || isYearOnlyTimelineValue(end))
    ) {
      return true;
    }
  }

  return false;
}

const countSharedTimelinesAcrossRoles = (roles: ExperienceLike[]): number => {
  const withStart = roles.filter((role) => role.Timeline?.Start);
  if (withStart.length < 2) {
    return 0;
  }

  const counts = new Map<string, number>();
  for (const role of withStart) {
    const key = `${String(role.Timeline?.Start ?? "")
      .trim()
      .toLowerCase()}|${String(role.Timeline?.End ?? "")
      .trim()
      .toLowerCase()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  let shared = 0;
  for (const count of counts.values()) {
    if (count >= 2) {
      shared += count;
    }
  }
  return shared;
};

export function getBrokenTimelineDiagnostics(
  result: ParsedResumeLike,
  rawText: string | null | undefined
): BrokenTimelineDiagnostics {
  const roles = getRoles(result);
  const missingStartCount = countMissingTimelineRoles(roles);
  const dateRangesInRawText = rawText?.trim()
    ? countDateRangesInText(rawText)
    : 0;
  const sharedTimelineCount = countSharedTimelinesAcrossRoles(roles);
  const missingStartsWithDates =
    missingStartCount > 0 && dateRangesInRawText >= 1;
  const brokenReasons: BrokenTimelineReason[] = [];
  if (missingStartsWithDates) {
    brokenReasons.push("missing_start_with_dates_in_rawtext");
  }
  const yearOnlyShared =
    sharedTimelineCount >= 2 &&
    dateRangesInRawText === 0 &&
    isYearOnlySharedTimelineAcrossRoles(roles);
  if (sharedTimelineCount >= 2 && !yearOnlyShared) {
    brokenReasons.push("shared_timeline_across_roles");
  }
  const broken = brokenReasons.length > 0;

  return {
    broken,
    brokenReasons,
    missingStartCount,
    totalRoles: roles.length,
    dateRangesInRawText,
    sharedTimelineCount,
  };
}
