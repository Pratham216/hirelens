export function parseLocationList(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }
  return [];
}

export function dedupeLocations(locations: string[]): string[] {
  return [
    ...new Set(locations.map((item) => item.trim()).filter(Boolean)),
  ].sort();
}

export function formatLocationList(input: unknown, max = 3): string {
  const list = dedupeLocations(parseLocationList(input));
  if (list.length === 0) {
    return "";
  }
  if (list.length <= max) {
    return list.join(", ");
  }
  return `${list.slice(0, max).join(", ")} +${list.length - max} more`;
}

export function toLocationArray(input: unknown): string[] {
  return dedupeLocations(parseLocationList(input));
}
