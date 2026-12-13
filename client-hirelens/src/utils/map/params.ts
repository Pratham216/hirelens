
export function toStringArray(
  value: unknown,
  options?: { splitCommas?: boolean }
): string[] {
  const splitCommas = options?.splitCommas ?? true;
  if (Array.isArray(value)) {
    return value
      .map(String)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    if (!splitCommas) {
      return [value.trim()];
    }

    return value.includes(",")
      ? value
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean)
      : [value.trim()];
  }
  return [];
}

export const toLocationArray = (value: unknown): string[] =>
  toStringArray(value, { splitCommas: false });

export function getSkillKey(item: {
  skill?: string;
  name?: string;
  shortFormOfSkill?: string;
  short_form_of_skill?: string;
  keyword?: string;
  criteria?: string;
  priority?: string;
}): string {
  const shortForm = item.shortFormOfSkill || item.short_form_of_skill;
  const keyword = item.keyword;
  let displayText = "";
  if (shortForm && shortForm !== "N/A") {
    displayText = shortForm;
  } else if (keyword && keyword !== "N/A") {
    displayText = keyword;
  } else {
    displayText = item.skill || item.name || "";
  }
  const base =
    displayText.trim() || item.skill || item.name || item.keyword || "unknown";
  return `${base}:${item.criteria ?? ""}:${item.priority ?? ""}`;
}

export const isAbortError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }
  const err = error as { name?: string; message?: string };
  return (
    err.name === "AbortError" ||
    (typeof err.message === "string" &&
      err.message.toLowerCase().includes("aborted"))
  );
};

