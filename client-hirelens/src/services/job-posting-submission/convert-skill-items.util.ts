import {
  getUnknownArray,
  isNonEmptyString,
  isRecord,
  resolvePriority,
} from "@/services/job-posting-submission/job-posting-skill-guards.util";

function convertSkillItem(item: unknown): unknown {
  if (!isRecord(item)) {
    return item;
  }

  const shortForm = isNonEmptyString(item.shortFormOfSkill)
    ? item.shortFormOfSkill
    : "";

  const priority = resolvePriority(item.importance, item.priority);
  const skill =
    (isNonEmptyString(item.question) ? item.question : undefined) ??
    (isNonEmptyString(item.skill) ? item.skill : undefined) ??
    "";

  return { skill, priority, shortFormOfSkill: shortForm };
}

function convertSkillItems(items: unknown[]): unknown[] {
  return items.map((item) => convertSkillItem(item));
}

export function buildJdGradingFromCriteriaStateHelper(
  criteriaState: Record<string, unknown>,
  preservedIdealCandidateSummary?: string
): Record<string, unknown> {
  return {
    experience: convertSkillItems(getUnknownArray(criteriaState, "experience")),
    technicalSkills: convertSkillItems(
      getUnknownArray(criteriaState, "technical")
    ),
    education: convertSkillItems(getUnknownArray(criteriaState, "education")),
    softSkills: convertSkillItems(getUnknownArray(criteriaState, "softskill")),
    idealCandidateSummary:
      preservedIdealCandidateSummary ||
      (isNonEmptyString(criteriaState.idealCandidateSummary)
        ? criteriaState.idealCandidateSummary
        : ""),
  };
}
