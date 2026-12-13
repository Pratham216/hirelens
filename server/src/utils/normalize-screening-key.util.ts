export function normalizeScreeningKey(value: unknown): string {
  const text = typeof value === "string" ? value : "";
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}
