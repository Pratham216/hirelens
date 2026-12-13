const WHITESPACE_REGEX = /\s+/g;
const NEWLINE_SPLIT_REGEX = /\r?\n/;
const ROLE_KEY_LENGTH = 40;
const MIN_KEY_LENGTH = 3;
const WINDOW_LINES = 3;

const normalizeForRoleMatch = (value: string): string =>
  value.toLowerCase().replace(WHITESPACE_REGEX, " ").trim();

interface RoleMatchKeys {
  titleKey: string;
  companyKey: string;
}

const roleMatchKeys = (
  title: string | null | undefined,
  company: string | null | undefined
): RoleMatchKeys => ({
  titleKey: title ? normalizeForRoleMatch(title).slice(0, ROLE_KEY_LENGTH) : "",
  companyKey: company
    ? normalizeForRoleMatch(company).slice(0, ROLE_KEY_LENGTH)
    : "",
});

const hasSearchableRoleKey = (keys: RoleMatchKeys): boolean =>
  keys.titleKey.length >= MIN_KEY_LENGTH ||
  keys.companyKey.length >= MIN_KEY_LENGTH;

const lineMatchesRole = (lower: string, keys: RoleMatchKeys): boolean =>
  (keys.titleKey.length >= MIN_KEY_LENGTH && lower.includes(keys.titleKey)) ||
  (keys.companyKey.length >= MIN_KEY_LENGTH && lower.includes(keys.companyKey));

export function* roleWindows(
  rawText: string,
  title: string | null | undefined,
  company: string | null | undefined
): Generator<string> {
  const keys = roleMatchKeys(title, company);
  if (!hasSearchableRoleKey(keys)) {
    return;
  }
  const lines = rawText.split(NEWLINE_SPLIT_REGEX);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!lineMatchesRole(normalizeForRoleMatch(line), keys)) {
      continue;
    }
    yield lines
      .slice(i, i + WINDOW_LINES)
      .filter(Boolean)
      .join(" ");
  }
}
