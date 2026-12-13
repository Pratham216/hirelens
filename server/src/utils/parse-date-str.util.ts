const YEAR_REGEX = /\b(19|20)\d{2}\b/;
const MM_YYYY_REGEX = /^(\d{1,2})[/-](\d{4})$/;
const YYYY_MM_REGEX = /^(\d{4})[/-](\d{1,2})$/;
const DD_MM_YYYY_REGEX = /^(\d{1,2})[/-](\d{1,2})[/-](\d{2}|\d{4})$/;
const YYYY_MM_DD_REGEX = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/;
const WHITESPACE_REGEX = /\s+/g;

const PRESENT_DATE_PHRASES = new Set([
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

const isPresentDatePhrase = (trimmed: string): boolean => {
  const normalized = trimmed.replace(WHITESPACE_REGEX, " ").trim();
  if (PRESENT_DATE_PHRASES.has(normalized)) {
    return true;
  }

  return PRESENT_DATE_PHRASES.has(normalized.replace(/ /g, ""));
};

const isValidMonth = (month: number): boolean => month >= 1 && month <= 12;

const isValidDay = (day: number, month: number, year: number): boolean => {
  if (day < 1 || day > 31 || !isValidMonth(month)) {
    return false;
  }
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const normalizeTwoDigitYear = (year: number): number => {
  if (year >= 100) {
    return year;
  }

  return 2000 + year;
};

const parseDayMonthYear = (trimmed: string): Date | null => {
  const match = trimmed.match(DD_MM_YYYY_REGEX);
  if (!match) {
    return null;
  }

  const first = Number.parseInt(match[1], 10);
  const second = Number.parseInt(match[2], 10);
  const year = normalizeTwoDigitYear(Number.parseInt(match[3], 10));

  let day: number;
  let month: number;

  if (first > 12 && isValidMonth(second)) {
    day = first;
    month = second;
  } else if (second > 12 && isValidMonth(first)) {
    day = second;
    month = first;
  } else if (isValidMonth(first) && isValidMonth(second)) {
    day = first;
    month = second;
  } else {
    return null;
  }

  if (!isValidDay(day, month, year)) {
    return null;
  }

  return new Date(year, month - 1, day);
};

const parseYearMonthDay = (trimmed: string): Date | null => {
  const match = trimmed.match(YYYY_MM_DD_REGEX);
  if (!match) {
    return null;
  }

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);

  if (!isValidDay(day, month, year)) {
    return null;
  }

  return new Date(year, month - 1, day);
};

export const parseDateStr = (
  dateStr: string | null | undefined
): Date | null => {
  if (!dateStr) {
    return null;
  }

  const trimmed = dateStr.trim().toLowerCase();

  if (!trimmed) {
    return null;
  }
  if (isPresentDatePhrase(trimmed)) {
    return new Date();
  }

  const ymd = parseYearMonthDay(trimmed);
  if (ymd) {
    return ymd;
  }

  const dmy = parseDayMonthYear(trimmed);
  if (dmy) {
    return dmy;
  }

  const mmYyyyMatch = trimmed.match(MM_YYYY_REGEX);
  if (mmYyyyMatch) {
    const month = Number.parseInt(mmYyyyMatch[1], 10);
    const year = Number.parseInt(mmYyyyMatch[2], 10);
    if (isValidMonth(month)) {
      return new Date(year, month - 1, 1);
    }
  }

  const yyyyMmMatch = trimmed.match(YYYY_MM_REGEX);
  if (yyyyMmMatch) {
    const year = Number.parseInt(yyyyMmMatch[1], 10);
    const month = Number.parseInt(yyyyMmMatch[2], 10);
    if (isValidMonth(month)) {
      return new Date(year, month - 1, 1);
    }
  }

  const d = new Date(dateStr);
  if (!Number.isNaN(d.getTime())) {
    return d;
  }

  const yearMatch = dateStr.match(YEAR_REGEX);
  if (yearMatch) {
    return new Date(Number.parseInt(yearMatch[0], 10), 0, 1);
  }

  return null;
};
