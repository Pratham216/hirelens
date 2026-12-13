import { INTERNAL_REVIEWER_EMAILS } from "@/constants/internal-reviewers";

const PARSING_ENGINE_OVERRIDE_EMAILS: readonly string[] = [];

export type ClientParserFlow = "pratham" | "whitetable";

const PARSING_ENGINE_OVERRIDE_SET = new Set(
  PARSING_ENGINE_OVERRIDE_EMAILS.map((email) => email.toLowerCase())
);

export function canShowParsingEngineSelector(
  userEmail?: string | null
): boolean {
  if (!userEmail) {
    return false;
  }
  return PARSING_ENGINE_OVERRIDE_SET.has(userEmail.trim().toLowerCase());
}

const INTERNAL_REVIEWER_SET = new Set(
  INTERNAL_REVIEWER_EMAILS.map((email) => email.toLowerCase())
);

export function isInternalReviewer(email: string | undefined): boolean {
  if (!email) {
    return false;
  }
  return INTERNAL_REVIEWER_SET.has(email.toLowerCase().trim());
}

export function canFlagCandidate(email: string | undefined): boolean {
  return isInternalReviewer(email);
}

export function isSourcingOptionSelected(sourcedFrom: string): boolean {
  return typeof sourcedFrom === "string" && sourcedFrom.trim() !== "";
}

