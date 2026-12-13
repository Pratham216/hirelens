import type { SkillItem } from "@hirelens/contracts/rest-onboarding";

interface ApiSkillItem {
  skill: string;
  priority: string;
  rating: number;
  shortFormOfSkill?: string;
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

function findOriginalItemByApiShortForm(
  apiItem: ApiSkillItem,
  originalItems: SkillItem[]
): SkillItem | undefined {
  if (!isNonEmptyString(apiItem.shortFormOfSkill)) {
    return;
  }

  const apiShortForm = normalize(apiItem.shortFormOfSkill);
  return originalItems.find(
    (item) =>
      isNonEmptyString(item?.shortFormOfSkill) &&
      normalize(item.shortFormOfSkill) === apiShortForm
  );
}

function findOriginalItemByExactSkill(
  apiItem: ApiSkillItem,
  originalItems: SkillItem[]
): SkillItem | undefined {
  if (!isNonEmptyString(apiItem.skill)) {
    return;
  }

  return originalItems.find((item) => item?.question === apiItem.skill);
}

function findOriginalItemByNormalizedQuestion(
  apiItem: ApiSkillItem,
  originalItems: SkillItem[]
): SkillItem | undefined {
  if (!isNonEmptyString(apiItem.skill)) {
    return;
  }

  const apiSkill = normalize(apiItem.skill);
  return originalItems.find(
    (item) =>
      isNonEmptyString(item?.question) && normalize(item.question) === apiSkill
  );
}

function findOriginalItemByReverseShortForm(
  apiItem: ApiSkillItem,
  originalItems: SkillItem[]
): SkillItem | undefined {
  if (!isNonEmptyString(apiItem.skill)) {
    return;
  }

  const apiSkill = normalize(apiItem.skill);
  return originalItems.find(
    (item) =>
      isNonEmptyString(item?.shortFormOfSkill) &&
      normalize(item.shortFormOfSkill) === apiSkill
  );
}

function findOriginalItemByPartialMatch(
  apiItem: ApiSkillItem,
  originalItems: SkillItem[]
): SkillItem | undefined {
  if (!isNonEmptyString(apiItem.skill)) {
    return;
  }

  const apiSkillLower = apiItem.skill.toLowerCase();
  return originalItems.find((item) => {
    if (!isNonEmptyString(item?.question)) {
      return false;
    }

    const questionLower = item.question.toLowerCase();
    const shortFormLower = isNonEmptyString(item.shortFormOfSkill)
      ? item.shortFormOfSkill.toLowerCase()
      : "";

    return (
      apiSkillLower.includes(questionLower) ||
      questionLower.includes(apiSkillLower) ||
      (shortFormLower !== "" && apiSkillLower.includes(shortFormLower)) ||
      (shortFormLower !== "" && shortFormLower.includes(apiSkillLower))
    );
  });
}

export function findOriginalItemForApiItem(
  apiItem: ApiSkillItem,
  originalItems: SkillItem[],
  index: number
): SkillItem | undefined {
  const matchers = [
    findOriginalItemByApiShortForm,
    findOriginalItemByExactSkill,
    findOriginalItemByNormalizedQuestion,
    findOriginalItemByReverseShortForm,
    findOriginalItemByPartialMatch,
  ] as const;

  for (const matcher of matchers) {
    const match = matcher(apiItem, originalItems);
    if (match) {
      return match;
    }
  }

  return index < originalItems.length ? originalItems[index] : undefined;
}
