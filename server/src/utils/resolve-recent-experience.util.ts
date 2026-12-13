const WHITESPACE_REGEX = /\s+/g;
const YEAR_REGEX = /\b((?:19|20)\d{2})\b/;
const MONTH_NAME_REGEX =
  /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/i;

const PRESENT_PHRASES = new Set([
  "present",
  "presently",
  "current",
  "now",
  "ongoing",
  "till now",
  "tillnow",
  "until now",
  "till date",
  "tilldate",
  "until date",
  "to date",
  "todate",
  "up to now",
  "up to date",
]);

const MONTH_INDEX: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

export interface ResumeTimeline {
  Start?: string | null;
  End?: string | null;
}

export interface ResumeExperienceLike {
  Company?: string | null;
  Title?: string | null;
  Timeline?: ResumeTimeline | null;
}

export interface ResumeEducationLike {
  College?: string | null;
  Degree?: string | null;
  Course?: string | null;
  Timeline?: ResumeTimeline | null;
}

export interface ResumeParsedLike {
  resume?: {
    WorkExperience?: ResumeExperienceLike[];
    Internships?: ResumeExperienceLike[];
    Education?: ResumeEducationLike[];
  };
  WorkExperience?: ResumeExperienceLike[];
  Internships?: ResumeExperienceLike[];
  Education?: ResumeEducationLike[];
}

export interface RecentExperienceEducationFallback {
  employer?: string | null;
  designation?: string | null;
  degree?: string | null;
  college?: string | null;
  experienceDetails?: string | null;
}

const normalizePhrase = (value: string): string =>
  value.replace(WHITESPACE_REGEX, " ").trim().toLowerCase();

const isPresentEnd = (value: string | null | undefined): boolean => {
  if (!value) {
    return false;
  }
  const normalized = normalizePhrase(value);
  if (PRESENT_PHRASES.has(normalized)) {
    return true;
  }
  return PRESENT_PHRASES.has(normalized.replace(/ /g, ""));
};

const extractYearMonthScore = (value: string | null | undefined): number => {
  if (!value?.trim()) {
    return 0;
  }
  if (isPresentEnd(value)) {
    return Number.MAX_SAFE_INTEGER;
  }
  const trimmed = value.trim();
  const yearMatch = trimmed.match(YEAR_REGEX);
  if (!yearMatch?.[1]) {
    return 0;
  }
  const year = Number.parseInt(yearMatch[1], 10);
  const monthMatch = trimmed.match(MONTH_NAME_REGEX);
  const monthKey = monthMatch?.[1]?.slice(0, 3).toLowerCase() ?? "";
  const month = MONTH_INDEX[monthKey] ?? 12;
  return year * 100 + month;
};

const timelineSortKey = (timeline?: ResumeTimeline | null): number => {
  if (!timeline) {
    return 0;
  }
  const endScore = extractYearMonthScore(timeline.End);
  if (endScore > 0) {
    return endScore;
  }
  return extractYearMonthScore(timeline.Start);
};

export const pickMostRecent = <T extends { Timeline?: ResumeTimeline | null }>(
  items: T[] | null | undefined
): T | null => {
  if (!items?.length) {
    return null;
  }
  return [...items].sort(
    (a, b) => timelineSortKey(b.Timeline) - timelineSortKey(a.Timeline)
  )[0];
};

export const getResumeRoot = (
  parsed: ResumeParsedLike | null | undefined
): NonNullable<ResumeParsedLike["resume"]> | null => {
  if (!parsed) {
    return null;
  }
  if (parsed.resume) {
    return parsed.resume;
  }
  return parsed;
};

const formatExperienceLine = (
  role: ResumeExperienceLike | null
): string | undefined => {
  if (!role) {
    return undefined;
  }
  const company = role.Company?.trim() ?? "";
  const title = role.Title?.trim() ?? "";
  if (company && title) {
    return `${company} | ${title}`;
  }
  return company || title || undefined;
};

const formatFallbackExperience = (
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  if (!fallback) {
    return undefined;
  }
  const firstFromDetails = fallback.experienceDetails?.split(" ")[0] ?? "";
  const employer = (fallback.employer || firstFromDetails).trim();
  const designation = (fallback.designation || firstFromDetails).trim();
  if (employer && designation) {
    return `${employer} | ${designation}`;
  }
  return employer || designation || undefined;
};

export const resolveRecentExperienceDisplay = (
  parsed: ResumeParsedLike | null | undefined,
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  const root = getResumeRoot(parsed);
  const combined = [
    ...(root?.WorkExperience ?? []),
    ...(root?.Internships ?? []),
  ];
  const fromParsed = formatExperienceLine(pickMostRecent(combined));
  if (fromParsed) {
    return fromParsed;
  }
  return formatFallbackExperience(fallback);
};
