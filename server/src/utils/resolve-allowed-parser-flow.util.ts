import {
  PARSING_ENGINE_OVERRIDE_EMAILS,
  type ResumeParserFlow,
} from "../constants/parsing-engine-allowlist.constants";

const OVERRIDE_EMAIL_SET = new Set(
  PARSING_ENGINE_OVERRIDE_EMAILS.map((email) => email.toLowerCase())
);

function canOverrideParsingEngine(userEmail?: string | null): boolean {
  if (!userEmail) {
    return false;
  }
  return OVERRIDE_EMAIL_SET.has(userEmail.trim().toLowerCase());
}

export function resolveAllowedParserFlow(
  requested: unknown,
  userEmail?: string | null
): ResumeParserFlow {
  if (canOverrideParsingEngine(userEmail) && requested === "whitetable") {
    return "whitetable";
  }
  return "pratham";
}
