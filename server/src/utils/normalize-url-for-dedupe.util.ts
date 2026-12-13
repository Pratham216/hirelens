export function normalizeUrlForDedupe(value: unknown): unknown {
  if (typeof value !== "string" || value.length === 0) {
    return value;
  }
  let parsed: URL;
  parsed = new URL(value);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return value;
  }
  let stripped = false;
  for (const name of Array.from(parsed.searchParams.keys())) {
    if (name.toLowerCase().startsWith("x-amz-")) {
      parsed.searchParams.delete(name);
      stripped = true;
    }
  }
  if (parsed.hash) {
    parsed.hash = "";
    stripped = true;
  }
  if (!stripped) {
    return value;
  }
  return `${parsed.origin}${parsed.pathname}${parsed.search}`;
}
