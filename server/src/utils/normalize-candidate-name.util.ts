const EMAIL_IN_NAME_REGEX = /\S+@\S+\.\S+/g;
const SINGLE_INITIAL_REGEX = /^\.?[A-Za-z]\.?$/;
const TRAILING_JUNK_REGEX = /[,|;:]+$/g;
const WHITESPACE_SPLIT_REGEX = /\s+/;
const LEADING_GLUED_INITIAL_REGEX = /^([A-Za-z])\.([A-Za-z])/g;
const SPACED_TRAILING_INITIAL_REGEX = /\s+\.\s*([A-Za-z])\b/g;
const ATTACHED_TRAILING_INITIAL_REGEX = /([A-Za-z]{2,})\.([A-Za-z])\b/g;
const TRAILING_DOTS_REGEX = /\.+$/g;
const DOT_REGEX = /\./g;
const INITIAL_PLUS_NAME_REGEX = /^([A-Za-z])\.?([A-Za-z]{2,})$/;

const isSingleInitial = (token: string): boolean =>
  SINGLE_INITIAL_REGEX.test(token);
const isBareSingleLetter = (token: string): boolean =>
  token.length === 1 && SINGLE_INITIAL_REGEX.test(token);
const stripDots = (value: string): string => value.replace(DOT_REGEX, "");
const stripToken = (value: string): string =>
  value.toLowerCase().replace(DOT_REGEX, "");

const collapseTrailingSpacedLetterRun = (tokens: string[]): string[] => {
  let runStart = tokens.length;
  while (runStart > 0 && isBareSingleLetter(tokens[runStart - 1] ?? "")) {
    runStart -= 1;
  }
  const runLength = tokens.length - runStart;
  if (runLength < 3) {
    return tokens;
  }
  const joined = tokens.slice(runStart).join("");
  return [...tokens.slice(0, runStart), joined];
};

const formatInitialToken = (token: string): string => {
  const letter = stripDots(token).charAt(0).toUpperCase();
  if (token.startsWith(".")) {
    return `.${letter}`;
  }
  if (token.endsWith(".")) {
    return `${letter}.`;
  }
  return letter;
};

const titleCaseToken = (token: string): string => {
  if (isSingleInitial(token)) {
    return formatInitialToken(token);
  }
  return token
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("-");
};

const collapseCaseInsensitivePairs = (text: string): string => {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const current = text[i] ?? "";
    const next = text[i + 1];
    if (next !== undefined && current.toLowerCase() === next.toLowerCase()) {
      out += current;
      i += 2;
    } else {
      out += current;
      i += 1;
    }
  }
  return out;
};

const looksLikeDoubledGlyphText = (compact: string): boolean => {
  if (compact.length < 6) {
    return false;
  }
  const collapsed = collapseCaseInsensitivePairs(compact);
  if (collapsed.length >= compact.length - 2) {
    return false;
  }
  const ratio = collapsed.length / compact.length;
  if (ratio > 0.65 || ratio < 0.4) {
    return false;
  }
  const pairedCharCount = compact.length - collapsed.length;
  return pairedCharCount / compact.length >= 0.35;
};

const collapseDoubledGlyphName = (name: string): string => {
  const compact = name.replace(/\s+/g, "");
  if (!looksLikeDoubledGlyphText(compact)) {
    return name;
  }
  const collapsed = collapseCaseInsensitivePairs(compact);
  const initialMatch = collapsed.match(INITIAL_PLUS_NAME_REGEX);
  if (initialMatch?.[1] && initialMatch[2]) {
    return `${initialMatch[1]}. ${initialMatch[2]}`;
  }
  return collapsed;
};

const normalizeInitialSpacing = (name: string): string => {
  let result = name.replace(LEADING_GLUED_INITIAL_REGEX, "$1. $2");
  result = result.replace(SPACED_TRAILING_INITIAL_REGEX, " .$1");
  result = result.replace(ATTACHED_TRAILING_INITIAL_REGEX, "$1 .$2");
  result = result.replace(WHITESPACE_SPLIT_REGEX, " ").trim();
  return result.replace(TRAILING_JUNK_REGEX, "").trim();
};

const removeConcatenatedDuplicates = (tokens: string[]): string[] => {
  const stripped = tokens.map(stripToken);
  const drop = new Set<number>();
  const concatKeys = new Set<string>();
  for (let i = 0; i < stripped.length; i++) {
    const left = stripped[i];
    if (!left) {
      continue;
    }
    for (let j = i + 1; j < stripped.length; j++) {
      const right = stripped[j];
      if (!right) {
        continue;
      }
      concatKeys.add(left + right);
      concatKeys.add(right + left);
    }
  }
  stripped.forEach((target, index) => {
    if (target && concatKeys.has(target)) {
      drop.add(index);
    }
  });
  return tokens.filter((_, index) => !drop.has(index));
};

const removeExactDuplicates = (tokens: string[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const token of tokens) {
    const key = stripToken(token);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(token);
  }
  return result;
};

const tokenizeName = (name: string): string[] => {
  let tokens = name.split(WHITESPACE_SPLIT_REGEX).filter(Boolean);
  tokens = collapseTrailingSpacedLetterRun(tokens);
  tokens = tokens.map((token) =>
    isSingleInitial(token) ? token : token.replace(TRAILING_DOTS_REGEX, "")
  );
  tokens = removeConcatenatedDuplicates(tokens);
  tokens = removeExactDuplicates(tokens);
  return tokens.map(titleCaseToken);
};

export const normalizeCandidateName = (
  raw: string | null | undefined
): string | null => {
  if (raw == null) {
    return null;
  }
  let name = String(raw).trim();
  if (!name) {
    return null;
  }
  name = name.replace(EMAIL_IN_NAME_REGEX, " ").trim();
  name = collapseDoubledGlyphName(name);
  name = normalizeInitialSpacing(name);
  if (!name) {
    return null;
  }
  const normalized = tokenizeName(name).join(" ").trim();
  if (normalized.length < 2) {
    return null;
  }
  return normalized;
};
