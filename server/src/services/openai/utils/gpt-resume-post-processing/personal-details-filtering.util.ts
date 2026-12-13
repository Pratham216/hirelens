import type { Misc, ParsedResume } from "./post-processor-types.util";

function isRedundantAcademic(lowerItem: string): boolean {
  return (
    lowerItem.includes("b.tech") ||
    lowerItem.includes("bachelor of") ||
    lowerItem.includes("information technology")
  );
}

function filterPersonalDetails(
  personal: string[],
  aboutText: string | null | undefined
): string[] {
  const lowerAbout = aboutText?.toLowerCase() || "";
  return personal.filter((item) => {
    const lowerItem = item.toLowerCase();
    if (lowerAbout.includes(lowerItem)) {
      return false;
    }
    return !isRedundantAcademic(lowerItem);
  });
}

function trimIndianLocation(location: string): string {
  const parts = location.split(",");
  const lastPart = parts.at(-1);
  if (
    parts.length > 1 &&
    lastPart &&
    lastPart.trim().toLowerCase() === "india"
  ) {
    return parts.slice(0, -1).join(",").trim();
  }
  return location;
}

function pruneStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value) || value.length === 0) {
    return undefined;
  }
  const names = value.filter(
    (item): item is string => typeof item === "string"
  );
  return names.length > 0 ? names : undefined;
}

function toDetailEntry(
  entry: unknown
): { key: string; values: string[] } | undefined {
  if (entry === null || entry === undefined) {
    return undefined;
  }
  if (typeof entry !== "object" || !("key" in entry && "values" in entry)) {
    return undefined;
  }
  const key: unknown = entry.key;
  const values: unknown = entry.values;
  if (typeof key !== "string" || !Array.isArray(values)) {
    return undefined;
  }
  const strings = values.filter(
    (value): value is string => typeof value === "string"
  );
  return { key, values: strings };
}

function pruneOtherDetails(
  value: unknown
): Array<{ key: string; values: string[] }> | undefined {
  if (!Array.isArray(value) || value.length === 0) {
    return undefined;
  }
  const details: Array<{ key: string; values: string[] }> = [];
  for (const entry of value) {
    const mapped = toDetailEntry(entry);
    if (mapped !== undefined) {
      details.push(mapped);
    }
  }
  return details.length > 0 ? details : undefined;
}

function pruneEmptyMiscKeys(misc: Misc): Misc | null {
  const cleanMisc: Misc = {};
  const location: unknown = misc.Location;
  if (typeof location === "string") {
    cleanMisc.Location = location;
  }
  const personal = pruneStringArray(misc.Personal);
  if (personal !== undefined) {
    cleanMisc.Personal = personal;
  }
  const careerBreak = pruneStringArray(misc.CareerBreak);
  if (careerBreak !== undefined) {
    cleanMisc.CareerBreak = careerBreak;
  }
  const otherDetails = pruneOtherDetails(misc.OtherDetails);
  if (otherDetails !== undefined) {
    cleanMisc.OtherDetails = otherDetails;
  }
  if (Object.keys(cleanMisc).length > 0) {
    return cleanMisc;
  }
  return null;
}

export function cleanRedundantMisc(result: ParsedResume): void {
  if (
    result.resume.Misc?.Personal &&
    Array.isArray(result.resume.Misc.Personal)
  ) {
    result.resume.Misc.Personal = filterPersonalDetails(
      result.resume.Misc.Personal,
      result.resume.About?.About
    );
  }

  if (
    result.resume.Misc?.Location &&
    typeof result.resume.Misc.Location === "string"
  ) {
    result.resume.Misc.Location = trimIndianLocation(
      result.resume.Misc.Location
    );
  }

  if (result.resume.Misc) {
    result.resume.Misc = pruneEmptyMiscKeys(result.resume.Misc);
  }
}
