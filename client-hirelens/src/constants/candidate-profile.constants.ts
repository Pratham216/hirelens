import { HIRING_STAGES_ARRAY } from "@hirelens/contracts/hiring-stages";
import type { HiringStage, SkillItem } from "@/types/candidate-profile";

export const HIRING_STAGES: HiringStage[] =
  HIRING_STAGES_ARRAY as HiringStage[];

export const DEFAULT_SKILL_CATEGORY = {
  exceeds: [] as SkillItem[],
  meets: [] as SkillItem[],
  notMeet: [] as SkillItem[],
};

export const COMMENTS_CONFIG = {
  maxLength: 1000,
  rows: 4,
  placeholder: "Add your comments about this candidate...",
  timeZone: "Asia/Kolkata",
  locale: "en-IN",
} as const;
