import type { SkillItem } from "@/types/candidate-profile";

export function getSkillName(
  item: SkillItem & {
    short_form_of_skill?: string;
  }
): string {
  if (
    (item.short_form_of_skill || item.keyword) &&
    item.short_form_of_skill !== "N/A" &&
    item.keyword !== "N/A"
  ) {
    return (
      (item.short_form_of_skill ?? item.keyword ?? item.skill) ||
      "Unknown Skill"
    );
  }
  return item.skill || "Unknown Skill";
}
