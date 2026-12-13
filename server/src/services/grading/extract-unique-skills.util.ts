import { z } from "zod";
import { parseJsonUnknown } from "../../utils/parse-json-safe.util";

const skillArraySchema = z.array(z.unknown()).nullish();

const skillContainerSchema = z.looseObject({
  Skills: skillArraySchema,
});

const resumeSkillsSchema = z.looseObject({
  WorkExperience: z.array(skillContainerSchema).nullish(),
  Education: z.array(skillContainerSchema).nullish(),
  CandidateOverall: z.looseObject({ Skills: skillArraySchema }).nullish(),
  Projects: z.array(skillContainerSchema).nullish(),
  Internships: z.array(skillContainerSchema).nullish(),
  resume: z.unknown().optional(),
});

type SkillContainer = z.infer<typeof skillContainerSchema>;

const addSkillsFromArray = (
  containers: SkillContainer[] | null | undefined,
  skillSet: Set<string>
): void => {
  if (!containers) {
    return;
  }
  for (const container of containers) {
    addSkillsToSet(container?.Skills, skillSet);
  }
};

const addSkillsToSet = (
  skills: unknown[] | null | undefined,
  skillSet: Set<string>
): void => {
  if (!skills) {
    return;
  }
  for (const skill of skills) {
    skillSet.add(String(skill).trim());
  }
};

export function extractUniqueSkills(resume: unknown): string[] {
  const decoded =
    typeof resume === "string" ? parseJsonUnknown(resume) : resume;
  const parsed = resumeSkillsSchema.parse(decoded);
  const nested =
    parsed.resume !== null &&
    typeof parsed.resume === "object" &&
    !Array.isArray(parsed.resume)
      ? resumeSkillsSchema.parse(parsed.resume)
      : null;

  const resumeObj = nested ?? parsed;
  const skillSet = new Set<string>();

  addSkillsFromArray(resumeObj.WorkExperience, skillSet);
  addSkillsFromArray(resumeObj.Education, skillSet);
  addSkillsFromArray(resumeObj.Projects, skillSet);
  addSkillsFromArray(resumeObj.Internships, skillSet);
  addSkillsToSet(resumeObj.CandidateOverall?.Skills, skillSet);

  return Array.from(skillSet).sort();
}
