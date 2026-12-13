export type ExperienceDurationPart = string | number | null | undefined;

export function formatExperienceDuration(
  years?: ExperienceDurationPart,
  months?: ExperienceDurationPart
): string {
  const y = typeof years === "number" ? years : Number(years || 0);
  const m = typeof months === "number" ? months : Number(months || 0);
  const parts: string[] = [];
  if (y) {
    parts.push(`${y} years`);
  }
  if (m) {
    parts.push(`${m} months`);
  }
  return parts.length > 0 ? parts.join(" ") : "0 years";
}
