import { JDRatingMarkPoints } from "../openai/schemas/jd-analysis.schema";
import type { JdGradingItem } from "./jd-grading-item.util";
import { normalizeJdGradingItem } from "./jd-grading-item.util";

export const normalizeJdGrading = (
  jdGradings: Record<string, unknown>
): Record<string, unknown> => {
  for (const category in jdGradings) {
    if (!Array.isArray(jdGradings[category])) {
      continue;
    }
    for (const [index, item] of (
      jdGradings[category] as JdGradingItem[]
    ).entries()) {
      if (item) {
        normalizeJdGradingItem(item, category, index);
      }
    }
  }
  return jdGradings;
};

export const calculateTotalMarksFromGrading = (
  categories: Record<string, unknown>
): number => {
  let totalMarks = 0;
  for (const category in categories) {
    if (!Array.isArray(categories[category])) {
      continue;
    }
    for (const item of categories[category] as Array<{ priority?: string }>) {
      const priorityMarks = (JDRatingMarkPoints as Record<string, number>)[
        item?.priority || ""
      ];
      if (priorityMarks !== undefined) {
        totalMarks += priorityMarks;
      }
    }
  }
  return totalMarks;
};

export const mergeJdGradingWithExisting = (
  newJdGrading: Record<string, unknown>,
  existingJdGrading: unknown
): Record<string, unknown> => {
  const merged = { ...newJdGrading };

  if (
    !existingJdGrading ||
    typeof existingJdGrading !== "object" ||
    !("experience" in existingJdGrading)
  ) {
    return merged;
  }

  const existing = existingJdGrading as {
    experience?: Array<{ skill?: string; shortFormOfSkill?: string }>;
    technicalSkills?: Array<{ skill?: string; shortFormOfSkill?: string }>;
    education?: Array<{ skill?: string; shortFormOfSkill?: string }>;
    softSkills?: Array<{ skill?: string; shortFormOfSkill?: string }>;
  };

  const buildShortFormMap = (
    existingCategory: Array<{ skill?: string; shortFormOfSkill?: string }>
  ): Map<string, string> => {
    const shortFormMap = new Map<string, string>();
    for (const item of existingCategory) {
      if (item.skill && item.shortFormOfSkill) {
        const isRealShortForm =
          item.shortFormOfSkill.trim().toLowerCase() !==
          item.skill.trim().toLowerCase();
        if (isRealShortForm) {
          shortFormMap.set(
            item.skill.trim().toLowerCase(),
            item.shortFormOfSkill
          );
        }
      }
    }
    return shortFormMap;
  };

  const isRealShortForm = (
    newShortForm: unknown,
    normalizedSkill: string
  ): boolean => {
    return Boolean(
      newShortForm &&
        typeof newShortForm === "string" &&
        newShortForm.trim() !== "" &&
        newShortForm.trim().toLowerCase() !== normalizedSkill
    );
  };

  const mergeItemShortForm = (
    newItem: Record<string, unknown>,
    shortFormMap: Map<string, string>
  ): Record<string, unknown> => {
    const skill = newItem.skill;
    if (typeof skill !== "string" || !skill.trim()) {
      return newItem;
    }

    const normalizedSkill = skill.trim().toLowerCase();
    const shortForm = shortFormMap.get(normalizedSkill);
    const newShortForm = newItem.shortFormOfSkill;
    const newShortFormIsReal = isRealShortForm(newShortForm, normalizedSkill);

    if (shortForm && !newShortFormIsReal) {
      return { ...newItem, shortFormOfSkill: shortForm };
    }

    return newItem;
  };

  const mergeCategory = (
    category: "experience" | "technicalSkills" | "education" | "softSkills"
  ): void => {
    const newCategory = Array.isArray(merged[category])
      ? (merged[category] as Record<string, unknown>[])
      : [];
    const existingCategory = Array.isArray(existing[category])
      ? existing[category]
      : [];

    if (existingCategory.length === 0) {
      return;
    }

    const shortFormMap = buildShortFormMap(existingCategory);
    const mergedCategory = newCategory.map((newItem) =>
      mergeItemShortForm(newItem, shortFormMap)
    );

    merged[category] = mergedCategory;
  };

  mergeCategory("experience");
  mergeCategory("technicalSkills");
  mergeCategory("education");
  mergeCategory("softSkills");

  return merged;
};
