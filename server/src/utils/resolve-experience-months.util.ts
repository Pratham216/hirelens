const EXPERIENCE_YEARS_REGEX = /(\d+)\s*year/i;
const EXPERIENCE_MONTHS_REGEX = /(\d+)\s*month/i;

const EXPERIENCE_QUESTION_KEYWORDS = [
  "years of experience",
  "experience in years",
  "months of experience",
  "experience in months",
  "total experience",
  "work experience",
];

interface TotalWorkExperience {
  years?: unknown;
  month?: unknown;
}

export interface ExperienceSources {
  yearsOfExperience?: unknown;
  monthsOfExperience?: unknown;
  resumeParsedData?: {
    resume?: {
      About?: { TotalWorkExperience?: TotalWorkExperience | null } | null;
    } | null;
    About?: { TotalWorkExperience?: TotalWorkExperience | null } | null;
  } | null;
  screeningQuestions?: Array<{
    question?: unknown;
    answer?: unknown;
  }> | null;
}

function toNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  return null;
}

function monthsFromTotalWork(
  total: TotalWorkExperience | null | undefined
): number | null {
  if (!total) {
    return null;
  }
  const years = toNumber(total.years);
  const months = toNumber(total.month);
  if (years === null && months === null) {
    return null;
  }
  return (years ?? 0) * 12 + (months ?? 0);
}

function isExperienceQuestion(question: unknown): boolean {
  if (typeof question !== "string") {
    return false;
  }
  const normalized = question.toLowerCase();
  return EXPERIENCE_QUESTION_KEYWORDS.some((keyword) =>
    normalized.includes(keyword)
  );
}

function monthsFromScreeningAnswers(
  screeningQuestions: ExperienceSources["screeningQuestions"]
): number | null {
  if (!Array.isArray(screeningQuestions)) {
    return null;
  }
  for (const qa of screeningQuestions) {
    if (!isExperienceQuestion(qa?.question)) {
      continue;
    }
    const answer = typeof qa?.answer === "string" ? qa.answer : "";
    if (!answer.trim()) {
      continue;
    }
    const yearsMatch = answer.match(EXPERIENCE_YEARS_REGEX);
    const monthsMatch = answer.match(EXPERIENCE_MONTHS_REGEX);
    const years = yearsMatch ? Number(yearsMatch[1]) : 0;
    const months = monthsMatch ? Number(monthsMatch[1]) : 0;
    if (years > 0 || months > 0) {
      return years * 12 + months;
    }
    return 0;
  }
  return null;
}

export function resolveExperienceMonths(
  sources: ExperienceSources | null | undefined
): number | null {
  if (!sources) {
    return null;
  }

  const directYears = toNumber(sources.yearsOfExperience);
  const directMonths = toNumber(sources.monthsOfExperience);
  if (directYears !== null || directMonths !== null) {
    return (directYears ?? 0) * 12 + (directMonths ?? 0);
  }

  const resume = sources.resumeParsedData;
  const fromResume =
    monthsFromTotalWork(resume?.resume?.About?.TotalWorkExperience) ??
    monthsFromTotalWork(resume?.About?.TotalWorkExperience);
  if (fromResume !== null) {
    return fromResume;
  }

  return monthsFromScreeningAnswers(sources.screeningQuestions);
}

export function splitExperienceMonths(months: number): {
  years: number;
  months: number;
} {
  return { years: Math.floor(months / 12), months: months % 12 };
}
