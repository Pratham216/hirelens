import { VALID_PRIORITIES } from "../../constants/jd-grading.constants";

export interface JdGradingItem {
  skill?: string;
  question?: string;
  priority?: string;
  importance?: string;
  shortFormOfSkill?: string;
}

const normalizeSkillValue = (item: JdGradingItem): string => {
  const skillValue = item.question || item.skill;
  return skillValue &&
    typeof skillValue === "string" &&
    skillValue.trim() !== ""
    ? skillValue
    : "Unknown Skill";
};

const normalizePriorityValue = (
  item: JdGradingItem,
  _category: string,
  _index: number
): string => {
  const priorityValue = item.priority || item.importance;
  const isValidPriority =
    priorityValue &&
    typeof priorityValue === "string" &&
    (VALID_PRIORITIES as readonly string[]).includes(priorityValue);

  if (isValidPriority) {
    return priorityValue;
  }

  return "Good to Have";
};

export const normalizeJdGradingItem = (
  item: JdGradingItem,
  category: string,
  index: number
): void => {
  const finalSkill = normalizeSkillValue(item);
  item.skill = finalSkill;
  item.priority = normalizePriorityValue(item, category, index);

  if (item.shortFormOfSkill === undefined || item.shortFormOfSkill === null) {
    item.shortFormOfSkill = "";
  }

  item.question = undefined;
  item.importance = undefined;
};
