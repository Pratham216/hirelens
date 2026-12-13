const PLACEHOLDER_NAME_VALUES = new Set([
  "",
  "n/a",
  "na",
  "none",
  "null",
  "undefined",
  "not provided",
  "not available",
  "unknown",
]);

export type BadNameReason = "null" | "not_string" | "empty" | "placeholder";

export function getBadNameReason(
  name: string | null | undefined
): BadNameReason | null {
  if (name === null || name === undefined) {
    return "null";
  }
  if (typeof name !== "string") {
    return "not_string";
  }

  const trimmed = name.trim();
  if (!trimmed) {
    return "empty";
  }
  if (PLACEHOLDER_NAME_VALUES.has(trimmed.toLowerCase())) {
    return "placeholder";
  }

  return null;
}
