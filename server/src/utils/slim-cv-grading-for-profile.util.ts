import {
  pickDefined,
  slimCvGradingSkillList,
  slimmedOrUndefined,
} from "./slim-cv-grading-skill.util";

export function slimCvGradingForProfile(
  cvGrading: unknown
): Record<string, unknown> | undefined {
  if (cvGrading == null || typeof cvGrading !== "object") {
    return undefined;
  }

  const source = cvGrading as Record<string, unknown>;
  const slim: Record<string, unknown> = {};

  const profileDetails = source.profile_details;
  if (profileDetails !== undefined) {
    slim.profile_details = profileDetails;
  }

  const skillFields = [
    "experience",
    "technicalSkills",
    "technical_skills",
    "education",
    "softSkills",
    "soft_skills",
  ] as const;

  for (const field of skillFields) {
    const slimmed = slimCvGradingSkillList(source[field]);
    if (slimmed !== undefined) {
      slim[field] = slimmed;
    }
  }

  pickDefined(
    source,
    ["backgroundProcessingCompleted", "backgroundProcessingFailed"],
    slim
  );

  return slimmedOrUndefined(slim);
}
