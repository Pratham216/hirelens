import { normalizeMobileNumbers } from "@hirelens/shared-utils/normalize-mobile-numbers";
import type { FabricatedResumeParseLike } from "../types/fabricated-resume-parse.type";
import { getBadEmailReason } from "./get-bad-email-reason.util";
import { hasPlaceholderResumeCompanyOrSchool } from "./is-placeholder-resume-organization.util";
import {
  DIGITS_ONLY_REGEX,
  EXACT_FAKE_PHONES,
  PAIRED_REPEATING_DIGITS_REGEX,
  phoneDigitVariants,
} from "./is-placeholder-resume-phone.util";

function isPlaceholderEmail(email: string | null | undefined): boolean {
  return getBadEmailReason(email) === "placeholder_domain";
}

function mostFrequentDigitCount(value: string): number {
  const counts = new Map<string, number>();
  let max = 0;
  for (const digit of value) {
    const next = (counts.get(digit) ?? 0) + 1;
    counts.set(digit, next);
    if (next > max) {
      max = next;
    }
  }
  return max;
}

function isLowEntropyPhone(national: string): boolean {
  if (national.length < 9) {
    return false;
  }
  if (new Set(national.split("")).size > 2) {
    return false;
  }
  return mostFrequentDigitCount(national) >= national.length - 1;
}

function isPlaceholderPhone(phone: string): boolean {
  const digits = phone.replace(DIGITS_ONLY_REGEX, "");
  if (digits.length < 8) {
    return false;
  }

  for (const national of phoneDigitVariants(digits)) {
    if (EXACT_FAKE_PHONES.has(national)) {
      return true;
    }

    const unique = new Set(national.split(""));

    if (isLowEntropyPhone(national)) {
      return true;
    }

    if (PAIRED_REPEATING_DIGITS_REGEX.test(national) && unique.size <= 4) {
      return true;
    }
  }

  return false;
}

function isPlaceholderCompanyOrSchool(
  result: FabricatedResumeParseLike,
  rawText?: string | null
): boolean {
  return hasPlaceholderResumeCompanyOrSchool(result, rawText);
}

export function isFabricatedResumeParse(
  result: FabricatedResumeParseLike | null | undefined,
  rawText?: string | null
): boolean {
  if (!result?.resume) {
    return false;
  }

  const about = result.resume.About;
  if (isPlaceholderEmail(about?.Email)) {
    return true;
  }

  const phones = normalizeMobileNumbers(about?.Mobile ?? null);
  if (phones.some((phone) => isPlaceholderPhone(phone))) {
    return true;
  }

  if (isPlaceholderCompanyOrSchool(result, rawText)) {
    return true;
  }

  return false;
}
