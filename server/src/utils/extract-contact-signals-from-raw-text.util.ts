import { isSuspiciousResumeEmail } from "./is-suspicious-resume-email.util";
import { collectUniqueMatches } from "./raw-text-collect.util";
import { repairTruncatedResumeEmail } from "./repair-truncated-resume-email.util";

const MAILTO_REGEX = /mailto:([^\s>"']+)/gi;
const PLAIN_TEXT_EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+/gi;
const LINKEDIN_URL_REGEX =
  /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-z0-9][a-z0-9-]*[a-z0-9]/gi;
const TEL_REGEX = /tel:([+\d\s()-]+)/gi;
const PHONE_CANDIDATE_REGEX =
  /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{2,4}\)?[\s-]?)?\d{5}[\s-]?\d{5}|\+\d{1,3}[\s-]?\d{10,12}/g;
const HEADER_LINE_LIMIT = 20;
const SECTION_HEADER_REGEX =
  /^(profile|summary|experience|education|skills|certifications|projects|achievements|objective|contact)/i;
const NON_DIGIT_REGEX = /\D/g;
const LINE_BREAK_REGEX = /\r?\n/;
const LONG_DIGIT_RUN_REGEX = /\d{7,}/;
const LABELED_FIELD_LINE_REGEX = /^(phone|email|mobile|linkedin)\s*:/i;
const WHITESPACE_SPLIT_REGEX = /\s+/;
const YEAR_ONLY_LINE_REGEX = /^\d{4}$/;
const DATE_RANGE_LINE_REGEX =
  /^(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\d{4}).*[-–—]/i;

function normalizeEmailCandidate(raw: string): string | null {
  const trimmed = raw.trim().split("?")[0]?.trim() || "";
  if (!trimmed.includes("@")) {
    return null;
  }
  const repaired = repairTruncatedResumeEmail(trimmed);
  return isSuspiciousResumeEmail(repaired) ? null : repaired;
}

function collectValidEmails(rawText: string): string[] {
  const groupByPattern = [1, 0];
  return collectUniqueMatches(
    rawText,
    [MAILTO_REGEX, PLAIN_TEXT_EMAIL_REGEX],
    (match, patternIndex) => match[groupByPattern[patternIndex] ?? 0] || "",
    normalizeEmailCandidate
  );
}

function normalizePhoneCandidate(raw: string): string | null {
  const digits = raw.replace(NON_DIGIT_REGEX, "");
  if (digits.length < 10 || digits.length > 15) {
    return null;
  }
  return raw.trim();
}

function headerText(rawText: string): string {
  return rawText.split(LINE_BREAK_REGEX).slice(0, HEADER_LINE_LIMIT).join("\n");
}

function digitsOf(phone: string): string {
  return phone.replace(NON_DIGIT_REGEX, "");
}

function collectValidPhones(rawText: string): string[] {
  return collectUniqueMatches(
    headerText(rawText),
    [TEL_REGEX, PHONE_CANDIDATE_REGEX],

    (match, patternIndex) => match[patternIndex === 0 ? 1 : 0] || "",
    normalizePhoneCandidate,
    digitsOf
  );
}

function collectLinkedInUrls(rawText: string): string[] {
  return collectUniqueMatches(
    rawText,
    [LINKEDIN_URL_REGEX],
    (match) => match[0].trim(),
    (url) => (url.startsWith("http") ? url : `https://${url}`),
    (url) => url.toLowerCase()
  );
}

function looksLikeNameLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length < 3) {
    return false;
  }
  if (trimmed.includes("@")) {
    return false;
  }
  if (LONG_DIGIT_RUN_REGEX.test(trimmed)) {
    return false;
  }
  if (SECTION_HEADER_REGEX.test(trimmed)) {
    return false;
  }
  if (YEAR_ONLY_LINE_REGEX.test(trimmed)) {
    return false;
  }
  if (DATE_RANGE_LINE_REGEX.test(trimmed)) {
    return false;
  }
  if (LABELED_FIELD_LINE_REGEX.test(trimmed)) {
    return false;
  }
  const words = trimmed.split(WHITESPACE_SPLIT_REGEX).filter(Boolean);
  return words.length >= 1 && words.length <= 6;
}

function collectHeaderNameCandidates(rawText: string): string[] {
  const lines = rawText
    .split(LINE_BREAK_REGEX)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, HEADER_LINE_LIMIT);

  const candidates: string[] = [];
  for (const line of lines) {
    if (looksLikeNameLine(line)) {
      candidates.push(line);
    }
    if (candidates.length >= 3) {
      break;
    }
  }
  return candidates;
}

export function rawTextHasRecoverableEmail(
  rawText: string | null | undefined
): boolean {
  if (!rawText?.trim()) {
    return false;
  }
  return collectValidEmails(rawText).length > 0;
}

export function rawTextHasRecoverablePhone(
  rawText: string | null | undefined
): boolean {
  if (!rawText?.trim()) {
    return false;
  }
  return collectValidPhones(rawText).length > 0;
}

export function rawTextHasRecoverableName(
  rawText: string | null | undefined
): boolean {
  if (!rawText?.trim()) {
    return false;
  }
  if (collectHeaderNameCandidates(rawText).length > 0) {
    return true;
  }
  return collectLinkedInUrls(rawText).length > 0;
}
