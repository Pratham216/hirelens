import { normalizeCandidateName } from "./normalize-candidate-name.util";

const LINKEDIN_SLUG_REGEX = /linkedin\.com\/in\/([a-z0-9][a-z0-9-]*[a-z0-9])/i;
const TRAILING_ID_SEGMENT_REGEX = /-[a-z0-9]*\d[a-z0-9]*$/i;
const INITIAL_TOKEN_REGEX = /^\.?[A-Za-z]\.?$/;
const WHITESPACE_SPLIT_REGEX = /\s+/;
const HAS_DIGIT_REGEX = /\d/;

function parseLinkedInSlugParts(linkedInUrl: string): string[] | null {
  const slugMatch = linkedInUrl.match(LINKEDIN_SLUG_REGEX);
  if (!slugMatch?.[1]) {
    return null;
  }

  let slug = slugMatch[1];
  while (TRAILING_ID_SEGMENT_REGEX.test(slug)) {
    slug = slug.replace(TRAILING_ID_SEGMENT_REGEX, "");
  }

  const parts = slug
    .split("-")
    .map((part) => part.trim().toLowerCase())
    .filter((part) => part.length > 1 && !HAS_DIGIT_REGEX.test(part));

  return parts.length >= 2 ? parts : null;
}

function titleCaseSlugParts(parts: string[]): string {
  return parts
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function expandInitialFirstName(
  tokens: string[],
  parts: string[]
): string | null {
  if (tokens.length < 2 || !INITIAL_TOKEN_REGEX.test(tokens[0])) {
    return null;
  }

  const initial = tokens[0].replace(/\./g, "").toUpperCase();
  const lastName = tokens.at(-1)?.toLowerCase();
  const slugFirst = parts[0];
  const slugLast = parts.at(-1);

  if (!(lastName && slugLast && lastName === slugLast)) {
    return null;
  }
  if (slugFirst.charAt(0).toUpperCase() !== initial) {
    return null;
  }

  return titleCaseSlugParts(parts);
}

function expandPartialFirstName(
  tokens: string[],
  parts: string[]
): string | null {
  if (tokens.length < 2) {
    return null;
  }

  const firstName = tokens[0]?.toLowerCase();
  const lastName = tokens.at(-1)?.toLowerCase();
  const slugFirst = parts[0];
  const slugLast = parts.at(-1);

  if (!(firstName && lastName && slugFirst && slugLast)) {
    return null;
  }
  if (lastName !== slugLast) {
    return null;
  }

  if (
    !(
      slugFirst.startsWith(firstName) &&
      slugFirst.length > firstName.length &&
      firstName.length >= 2
    )
  ) {
    return null;
  }

  return titleCaseSlugParts(parts);
}

export const enrichCandidateNameFromLinkedIn = (
  parsedName: string | null | undefined,
  linkedInUrl: string | null | undefined
): string | null => {
  const base = normalizeCandidateName(parsedName);
  if (!(base && linkedInUrl)) {
    return base;
  }

  const parts = parseLinkedInSlugParts(linkedInUrl);
  if (!parts) {
    return base;
  }

  const tokens = base.split(WHITESPACE_SPLIT_REGEX);
  const fromInitial = expandInitialFirstName(tokens, parts);
  if (fromInitial) {
    return normalizeCandidateName(fromInitial);
  }

  const fromPartial = expandPartialFirstName(tokens, parts);
  if (fromPartial) {
    return normalizeCandidateName(fromPartial);
  }

  return base;
};
