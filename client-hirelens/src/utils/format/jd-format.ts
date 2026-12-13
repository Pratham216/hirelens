import type { SkillItem } from "@/types/candidate-profile";

export type SkillItemWithLegacy = SkillItem & {
  short_form_of_skill?: string;
};
export function getSkillDisplayText(item: SkillItemWithLegacy): string {
  const shortForm = item.shortFormOfSkill || item.short_form_of_skill;
  const keyword = item.keyword;

  if (shortForm && shortForm !== "N/A") {
    return shortForm;
  }
  if (keyword && keyword !== "N/A") {
    return keyword;
  }
  return item.skill || item.name || "";
}
export const truncateInMiddle = (str: string, maxLength: number): string => {
  if (str.length <= maxLength) {
    return str;
  }
  const halfLength = Math.floor(maxLength / 2) - 2;
  const start = str.slice(0, halfLength);
  const end = str.slice(str.length - halfLength);
  return `${start}...${end}`;
};
export function normalizeJobTypeToken(value: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");
  if (normalized === "on site" || normalized === "onsite") {
    return "Onsite";
  }
  if (normalized === "full time" || normalized === "fulltime") {
    return "Full-time";
  }
  if (normalized === "part time" || normalized === "parttime") {
    return "Part-time";
  }
  if (normalized === "hybrid") {
    return "Hybrid";
  }
  if (normalized === "remote") {
    return "Remote";
  }
  if (normalized === "internship") {
    return "Internship";
  }
  return value;
}
