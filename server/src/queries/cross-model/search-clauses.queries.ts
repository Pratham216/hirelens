import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";

export function buildNameEmailSearchOr(
  search: string,
  extraFields: string[] = []
): Record<string, unknown>[] {
  const searchRegex = new RegExp(escapeRegExp(search), "i");
  return ["firstName", "lastName", "email", ...extraFields].map((field) => ({
    [field]: searchRegex,
  }));
}

export const splitFilterList = (value: string | undefined): string[] =>
  value
    ? value
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
    : [];
