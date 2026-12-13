import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";

export function jobTypeTokenPattern(token: string): string {
  const normalized = token
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return normalized
    .split(" ")
    .map((word) => escapeRegExp(word))
    .join("[\\s\\-_]*");
}
