import type { SkillItem } from "@hirelens/contracts/rest-onboarding";
import {
  getValidPriority,
  type Priority,
} from "@/schemas/screening-criteria-criteria-form-schema";
import {
  findOriginalItemForApiItem,
  isNonEmptyString,
} from "@/utils/map/grading-match";

interface ApiSkillItem {
  skill: string;
  priority: string;
  rating: number;
  shortFormOfSkill?: string;
}

function isLikelyShortFormSkill(
  apiSkill: string,
  originalItems: SkillItem[]
): boolean {
  if (apiSkill.length >= 50) {
    return false;
  }

  const apiSkillNormalized = apiSkill.toLowerCase();
  return originalItems.some(
    (item) =>
      isNonEmptyString(item.shortFormOfSkill) &&
      item.shortFormOfSkill.toLowerCase() === apiSkillNormalized
  );
}

function getFullSkillText(
  apiItem: ApiSkillItem,
  originalItem: SkillItem | undefined,
  originalItems: SkillItem[]
): string {
  if (isNonEmptyString(originalItem?.question)) {
    return originalItem.question;
  }

  if (!isNonEmptyString(apiItem.skill)) {
    return "Unknown Skill";
  }

  if (!isLikelyShortFormSkill(apiItem.skill, originalItems)) {
    return apiItem.skill;
  }

  const matchingItem = originalItems.find(
    (item) =>
      isNonEmptyString(item.shortFormOfSkill) &&
      item.shortFormOfSkill.toLowerCase() === apiItem.skill.toLowerCase()
  );
  return matchingItem?.question ?? apiItem.skill;
}

function getShortFormOfSkill(
  apiItem: ApiSkillItem,
  originalItem: SkillItem | undefined
): string {
  return apiItem.shortFormOfSkill ?? originalItem?.shortFormOfSkill ?? "";
}

function getFinalPriority(
  apiItem: ApiSkillItem,
  originalItem: SkillItem | undefined
): Priority {
  if (originalItem?.importance) {
    return getValidPriority(originalItem.importance);
  }

  if (apiItem.priority) {
    return getValidPriority(apiItem.priority);
  }

  return "Good to Have";
}

function ensureSkillIsNotShortForm(
  fullSkillText: string,
  shortForm: string,
  originalItem: SkillItem | undefined
): string {
  if (fullSkillText.trim() !== shortForm.trim()) {
    return fullSkillText;
  }

  if (
    isNonEmptyString(originalItem?.question) &&
    originalItem.question !== shortForm
  ) {
    return originalItem.question;
  }

  return fullSkillText;
}

export const mergeWithOriginalData = (
  apiItems: ApiSkillItem[],
  originalItems: SkillItem[]
) => {
  return apiItems.map((apiItem, index) => {
    const originalItem = findOriginalItemForApiItem(
      apiItem,
      originalItems,
      index
    );
    const shortForm = getShortFormOfSkill(apiItem, originalItem);
    const rawFullSkillText = getFullSkillText(
      apiItem,
      originalItem,
      originalItems
    );
    const fullSkillText = ensureSkillIsNotShortForm(
      rawFullSkillText,
      shortForm,
      originalItem
    );
    const finalPriority = getFinalPriority(apiItem, originalItem);

    return {
      skill: fullSkillText,
      priority: finalPriority,
      rating: apiItem.rating,
      shortFormOfSkill: shortForm,
    };
  });
};
