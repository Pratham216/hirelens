import { captureError } from "@/services/analytics";

const VALID_PRIORITIES = [
  "Very Important",
  "Important",
  "Good to Have",
] as const;
export type ValidPriority = (typeof VALID_PRIORITIES)[number];

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function isValidPriority(value: unknown): value is ValidPriority {
  return (
    typeof value === "string" &&
    VALID_PRIORITIES.includes(value as (typeof VALID_PRIORITIES)[number])
  );
}

export function getUnknownArray(
  value: Record<string, unknown>,
  key: string
): unknown[] {
  const maybeArray = value[key];
  return Array.isArray(maybeArray) ? maybeArray : [];
}

export function hasAnyNonEmptySkillCategory(
  jdGrading: Record<string, unknown>
): boolean {
  const categories = [
    "experience",
    "technicalSkills",
    "education",
    "softSkills",
  ] as const;
  return categories.some(
    (category) => getUnknownArray(jdGrading, category).length > 0
  );
}

function hasShortFormPopulated(items: unknown[]): boolean {
  return items.some((item) => {
    if (!isRecord(item)) {
      return false;
    }
    return isNonEmptyString(item.shortFormOfSkill);
  });
}

export function jdGradingHasShortForm(
  jdGrading: Record<string, unknown>
): boolean {
  const categories = [
    "experience",
    "technicalSkills",
    "education",
    "softSkills",
  ] as const;
  return categories.some((category) =>
    hasShortFormPopulated(getUnknownArray(jdGrading, category))
  );
}

function ensureSkillPresent(
  itemObj: Record<string, unknown>,
  originalItem: unknown
): void {
  const hasSkill =
    isNonEmptyString(itemObj.skill) ||
    (typeof itemObj.skill === "string" && itemObj.skill.trim() !== "");
  if (hasSkill) {
    return;
  }

  if (isNonEmptyString(itemObj.question)) {
    itemObj.skill = itemObj.question;
    return;
  }

  if (isNonEmptyString(itemObj.shortFormOfSkill)) {
    itemObj.skill = itemObj.shortFormOfSkill;
    captureError(originalItem, {
      method: "ensureSkillPresent",
      context: "Using shortFormOfSkill as skill (should be full text)",
    });
    return;
  }

  itemObj.skill = "Unknown Skill";
  captureError(originalItem, {
    method: "ensureSkillPresent",
    context: "Could not find skill value",
  });
}

function ensureSkillIsNotShortForm(itemObj: Record<string, unknown>): void {
  if (
    !(
      isNonEmptyString(itemObj.shortFormOfSkill) &&
      isNonEmptyString(itemObj.skill)
    )
  ) {
    return;
  }

  if (itemObj.skill.trim() !== itemObj.shortFormOfSkill.trim()) {
    return;
  }

  if (
    isNonEmptyString(itemObj.question) &&
    itemObj.question !== itemObj.shortFormOfSkill
  ) {
    itemObj.skill = itemObj.question;
  }
}

export function resolvePriority(
  importance: unknown,
  priority: unknown
): ValidPriority {
  if (isValidPriority(priority)) {
    return priority;
  }
  if (isValidPriority(importance)) {
    return importance;
  }
  return "Good to Have";
}

function ensurePriorityValid(
  itemObj: Record<string, unknown>,
  originalItem: unknown
): void {
  if (isValidPriority(itemObj.priority)) {
    return;
  }

  if (isValidPriority(itemObj.importance)) {
    itemObj.priority = itemObj.importance;
    return;
  }

  itemObj.priority = "Good to Have";
  captureError(originalItem, {
    method: "ensurePriorityValid",
    context: 'Invalid or missing priority, defaulting to "Good to Have"',
  });
}

export function validateAndFixSkillItems(items: unknown[]): unknown[] {
  return items.map((item) => {
    if (!isRecord(item)) {
      return item;
    }

    const itemObj = item as Record<string, unknown>;
    ensureSkillPresent(itemObj, item);
    ensureSkillIsNotShortForm(itemObj);
    ensurePriorityValid(itemObj, item);
    return item;
  });
}
