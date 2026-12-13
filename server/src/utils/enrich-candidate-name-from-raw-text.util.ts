import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";
import { normalizeCandidateName } from "./normalize-candidate-name.util";

const TRAILING_INITIAL_TOKEN_REGEX = /^\.?[A-Za-z]\.?$/;
const WHITESPACE_SPLIT_REGEX = /\s+/;

export const enrichCandidateNameFromRawText = (
  parsedName: string | null | undefined,
  rawText: string | null | undefined
): string | null => {
  const base = normalizeCandidateName(parsedName);
  if (!(base && rawText?.trim())) {
    return base;
  }

  const tokens = base.split(WHITESPACE_SPLIT_REGEX);
  const lastToken = tokens.at(-1) ?? "";
  if (tokens.length >= 2 && TRAILING_INITIAL_TOKEN_REGEX.test(lastToken)) {
    return base;
  }

  const firstToken = tokens[0];
  if (!firstToken || firstToken.length < 2) {
    return base;
  }

  const escaped = escapeRegExp(firstToken);

  const trailingInitialRegex = new RegExp(
    `\\b${escaped}\\b\\s*\\.\\s*([A-Za-z])\\b`,
    "i"
  );
  const match = rawText.match(trailingInitialRegex);
  if (!match?.[1]) {
    return base;
  }

  const initial = match[1].toUpperCase();

  return normalizeCandidateName(`${base} .${initial}`);
};
