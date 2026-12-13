const CANONICAL_JOB_TYPES: Record<string, string> = {
  fulltime: "Full Time",
  parttime: "Part Time",
  remote: "Remote",
  internship: "Internship",
  hybrid: "Hybrid",
  onsite: "On-Site",
};

export function normalizeJobType(value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }
  const key = value.toLowerCase().replace(/[\s-]+/g, "");
  return CANONICAL_JOB_TYPES[key] ?? value;
}

export function normalizeJobTypes(value: unknown): unknown {
  if (!Array.isArray(value)) {
    return value;
  }
  return value.map(normalizeJobType);
}
