export function pickDefined(
  source: Record<string, unknown>,
  keys: readonly string[],
  target: Record<string, unknown> = {}
): Record<string, unknown> {
  for (const key of keys) {
    if (source[key] !== undefined) {
      target[key] = source[key];
    }
  }
  return target;
}

export function slimmedOrUndefined(
  slim: Record<string, unknown>
): Record<string, unknown> | undefined {
  return Object.keys(slim).length > 0 ? slim : undefined;
}

const SLIM_SKILL_KEYS = [
  "skill",
  "name",
  "priority",
  "criteria",
  "description",
  "keyword",
  "shortFormOfSkill",
  "short_form_of_skill",
  "detailed_evidence",
  "missing_elements",
  "hr_override",
] as const;

function slimCvGradingSkill(skill: unknown): Record<string, unknown> | null {
  if (skill == null || typeof skill !== "object") {
    return null;
  }

  const source = skill as Record<string, unknown>;
  const slim = pickDefined(source, SLIM_SKILL_KEYS);

  return Object.keys(slim).length > 0 ? slim : null;
}

export function slimCvGradingSkillList(
  skills: unknown
): Record<string, unknown>[] | undefined {
  if (!Array.isArray(skills)) {
    return undefined;
  }

  const slimmed = skills
    .map((item) => slimCvGradingSkill(item))
    .filter((item): item is Record<string, unknown> => item != null);

  return slimmed.length > 0 ? slimmed : [];
}
