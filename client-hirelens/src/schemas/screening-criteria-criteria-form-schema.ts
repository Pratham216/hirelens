import { z } from "zod";

const VALID_PRIORITIES = [
  "Very Important",
  "Important",
  "Good to Have",
] as const;

export type Priority = (typeof VALID_PRIORITIES)[number];

function isPriority(value: unknown): value is Priority {
  return (
    typeof value === "string" &&
    VALID_PRIORITIES.some((priority) => priority === value)
  );
}

export const getValidPriority = (importance: string | undefined): Priority => {
  if (importance && isPriority(importance)) {
    return importance;
  }
  return "Good to Have";
};

const skillItemSchema = z.object({
  question: z.string().min(1, "Question is required"),
  importance: z
    .enum(VALID_PRIORITIES, {
      message: "Invalid priority value",
    })
    .transform((val) => {
      return isPriority(val) ? val : "Good to Have";
    }),
  shortFormOfSkill: z.string(),
});

export const criteriaFormSchema = z.object({
  experience: z.array(skillItemSchema),
  education: z.array(skillItemSchema),
  technicalSkills: z.array(skillItemSchema),
  softSkills: z.array(skillItemSchema),
});

export type CriteriaFormData = z.infer<typeof criteriaFormSchema>;

export const normalizeSkillItem = (item: {
  question: string;
  importance: string;
  shortFormOfSkill: string;
}): {
  question: string;
  importance: Priority;
  shortFormOfSkill: string;
} => {
  const validImportance = VALID_PRIORITIES.includes(item.importance as Priority)
    ? (item.importance as Priority)
    : "Good to Have";
  return {
    question: item.question || "",
    importance: validImportance,
    shortFormOfSkill: item.shortFormOfSkill || "",
  };
};
