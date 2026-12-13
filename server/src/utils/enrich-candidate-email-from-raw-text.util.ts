import { isSuspiciousResumeEmail } from "./is-suspicious-resume-email.util";
import { collectUniqueMatches } from "./raw-text-collect.util";
import { repairTruncatedResumeEmail } from "./repair-truncated-resume-email.util";

const MAILTO_REGEX = /mailto:([^\s>"']+)/gi;
const MAILTO_PREFIX_REGEX = /^mailto:/i;
const PLAIN_TEXT_EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+/gi;

type EmailEnrichmentSource =
  | "unchanged"
  | "parsed_repair"
  | "mailto"
  | "plain_text"
  | "prefix_upgrade";

export interface EmailEnrichmentOutcome {
  email: string | null;
  previousEmail: string | null;
  source: EmailEnrichmentSource;
}

function normalizeEmailCandidate(raw: string): string | null {
  let email = raw.trim();
  if (email.includes("%")) {
    email = decodeURIComponent(email);
  }
  email = email.replace(MAILTO_PREFIX_REGEX, "").split("?")[0]?.trim() || "";
  if (!email?.includes("@")) {
    return null;
  }
  return repairTruncatedResumeEmail(email);
}

function collectMailtoEmails(rawText: string): string[] {
  return collectUniqueMatches(
    rawText,
    [MAILTO_REGEX],
    (match) => match[1] || "",
    normalizeEmailCandidate
  );
}

function collectPlainTextEmails(rawText: string): string[] {
  return collectUniqueMatches(
    rawText,
    [PLAIN_TEXT_EMAIL_REGEX],
    (match) => match[0] || "",
    normalizeEmailCandidate
  );
}

function pickBestEmailCandidate(candidates: string[]): string | null {
  const valid = [...new Set(candidates)]
    .map((email) => repairTruncatedResumeEmail(email))
    .filter((email) => !isSuspiciousResumeEmail(email));

  if (valid.length === 0) {
    return null;
  }

  return valid.sort((a, b) => b.length - a.length)[0] ?? null;
}

function repairParsedEmail(
  parsedEmail: string | null | undefined
): string | null {
  if (typeof parsedEmail !== "string" || !parsedEmail.trim()) {
    return null;
  }

  const repaired = repairTruncatedResumeEmail(parsedEmail.trim());
  if (isSuspiciousResumeEmail(repaired)) {
    return parsedEmail.trim();
  }
  return repaired;
}

function resolveSourceFromCandidates(
  email: string,
  mailtos: string[],
  plainTextEmails: string[]
): EmailEnrichmentSource {
  if (mailtos.includes(email)) {
    return "mailto";
  }
  if (plainTextEmails.includes(email)) {
    return "plain_text";
  }
  return "prefix_upgrade";
}

export function enrichCandidateEmailFromRawText(
  parsedEmail: string | null | undefined,
  rawText: string | null | undefined
): EmailEnrichmentOutcome {
  const previousEmail =
    typeof parsedEmail === "string" && parsedEmail.trim()
      ? parsedEmail.trim()
      : null;
  const current = repairParsedEmail(parsedEmail);
  let source: EmailEnrichmentSource = "unchanged";

  if (
    previousEmail &&
    current &&
    current !== previousEmail &&
    !isSuspiciousResumeEmail(current)
  ) {
    source = "parsed_repair";
  }

  if (!rawText?.trim()) {
    return { email: current, previousEmail, source };
  }

  const mailtos = collectMailtoEmails(rawText);
  const plainTextEmails = collectPlainTextEmails(rawText);
  const candidates = [...mailtos, ...plainTextEmails];
  const bestFromRawText = pickBestEmailCandidate(candidates);

  if (!current || isSuspiciousResumeEmail(current)) {
    if (bestFromRawText) {
      return {
        email: bestFromRawText,
        previousEmail,
        source: resolveSourceFromCandidates(
          bestFromRawText,
          mailtos,
          plainTextEmails
        ),
      };
    }
    return { email: current, previousEmail, source };
  }

  if (!bestFromRawText) {
    return { email: current, previousEmail, source };
  }

  const currentLower = current.toLowerCase();
  const betterPrefix = candidates
    .map((email) => repairTruncatedResumeEmail(email))
    .find(
      (email) =>
        email !== currentLower &&
        !isSuspiciousResumeEmail(email) &&
        (email.startsWith(currentLower) || currentLower.startsWith(email))
    );

  if (betterPrefix && betterPrefix.length > currentLower.length) {
    return {
      email: betterPrefix,
      previousEmail,
      source: resolveSourceFromCandidates(
        betterPrefix,
        mailtos,
        plainTextEmails
      ),
    };
  }

  if (
    bestFromRawText.length > currentLower.length &&
    (bestFromRawText.startsWith(currentLower) ||
      currentLower.startsWith(bestFromRawText))
  ) {
    return {
      email: bestFromRawText,
      previousEmail,
      source: resolveSourceFromCandidates(
        bestFromRawText,
        mailtos,
        plainTextEmails
      ),
    };
  }

  return { email: current, previousEmail, source };
}
