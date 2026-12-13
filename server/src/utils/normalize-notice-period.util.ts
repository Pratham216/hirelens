const NA_VALUES = new Set(["", "n/a", "not available", "na"]);

const CANONICAL_RANGES = [
  "0-15Days",
  "15-30Days",
  "30-45Days",
  "45-60Days",
  "> 60Days",
] as const;

const ALIAS_TO_CANONICAL: Record<string, (typeof CANONICAL_RANGES)[number]> = {
  "0-15days": "0-15Days",
  "0-15 days": "0-15Days",
  "0 - 15 days": "0-15Days",
  "0-15": "0-15Days",
  "15-30days": "15-30Days",
  "15-30 days": "15-30Days",
  "15 - 30 days": "15-30Days",
  "15-30": "15-30Days",
  "30-45days": "30-45Days",
  "30-45 days": "30-45Days",
  "30 - 45 days": "30-45Days",
  "30-45": "30-45Days",
  "45-60days": "45-60Days",
  "45-60 days": "45-60Days",
  "45 - 60 days": "45-60Days",
  "45-60": "45-60Days",
  ">60days": "> 60Days",
  "> 60days": "> 60Days",
  ">60 days": "> 60Days",
  "> 60 days": "> 60Days",
  ">60": "> 60Days",
  "> 60": "> 60Days",
};

const RANGE_REGEX = /(\d+)\s*-\s*(\d+)/;
const DIGIT_REGEX = /\d+/;

const bucketFromDays = (
  days: number
): (typeof CANONICAL_RANGES)[number] | "" => {
  if (days <= 15) {
    return "0-15Days";
  }
  if (days <= 30) {
    return "15-30Days";
  }
  if (days <= 45) {
    return "30-45Days";
  }
  if (days <= 60) {
    return "45-60Days";
  }
  return "> 60Days";
};

export const normalizeNoticePeriod = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed || NA_VALUES.has(trimmed.toLowerCase())) {
    return "";
  }

  const aliasKey = trimmed.toLowerCase().replace(/\s+/g, " ");
  const compactKey = aliasKey.replace(/\s/g, "");
  if (ALIAS_TO_CANONICAL[aliasKey]) {
    return ALIAS_TO_CANONICAL[aliasKey];
  }
  if (ALIAS_TO_CANONICAL[compactKey]) {
    return ALIAS_TO_CANONICAL[compactKey];
  }

  if (trimmed.includes(">") || trimmed.toLowerCase().includes("greater")) {
    return "> 60Days";
  }

  const rangeMatch = trimmed.match(RANGE_REGEX);
  if (rangeMatch) {
    const start = Number.parseInt(rangeMatch[1], 10);
    const end = Number.parseInt(rangeMatch[2], 10);
    if (!(Number.isNaN(start) || Number.isNaN(end))) {
      return bucketFromDays(end);
    }
  }

  const digitMatch = trimmed.match(DIGIT_REGEX);
  if (digitMatch) {
    const days = Number.parseInt(digitMatch[0], 10);
    if (!Number.isNaN(days) && days >= 0) {
      return bucketFromDays(days);
    }
  }

  return "";
};

export const isNoticePeriodQuestion = (questionText: string): boolean =>
  questionText.includes("notice period") ||
  questionText.includes("available to join") ||
  questionText.includes("when can you join");

export const normalizeNoticePeriodAnswer = (
  question: string,
  answer: string
): string => {
  if (!isNoticePeriodQuestion(question.toLowerCase())) {
    return answer;
  }
  return normalizeNoticePeriod(answer) || answer;
};
