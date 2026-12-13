import {
  getUnknownArray,
  isNonEmptyString,
  isRecord,
} from "./job-posting-skill-guards.util";

const buildShortFormMap = (
  jdGradingCategory: unknown[]
): Map<string, string> => {
  const shortFormMap = new Map<string, string>();
  for (const item of jdGradingCategory) {
    if (
      isRecord(item) &&
      isNonEmptyString(item.skill) &&
      isNonEmptyString(item.shortFormOfSkill)
    ) {
      shortFormMap.set(item.skill.trim().toLowerCase(), item.shortFormOfSkill);
    }
  }
  return shortFormMap;
};

const applyShortFormToItem = (
  criteriaItem: unknown,
  shortFormMap: Map<string, string>
): unknown => {
  if (!isRecord(criteriaItem)) {
    return criteriaItem;
  }
  const criteriaSkill = isNonEmptyString(criteriaItem.skill)
    ? criteriaItem.skill.trim().toLowerCase()
    : "";
  const shortForm = shortFormMap.get(criteriaSkill);
  if (shortForm) {
    return { ...criteriaItem, shortFormOfSkill: shortForm };
  }
  return criteriaItem;
};

export const mergeSingleCategory = (
  builtJdGrading: Record<string, unknown>,
  jdGrading: Record<string, unknown>,
  category: string
): unknown[] => {
  const criteriaCategory = getUnknownArray(builtJdGrading, category);
  const jdGradingCategory = getUnknownArray(jdGrading, category);
  if (jdGradingCategory.length === 0) {
    return criteriaCategory;
  }
  const shortFormMap = buildShortFormMap(jdGradingCategory);
  return criteriaCategory.map((criteriaItem) =>
    applyShortFormToItem(criteriaItem, shortFormMap)
  );
};
