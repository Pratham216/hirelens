import mongoose from "mongoose";
import { SkillGradingSchema } from "./skill-grading.schema";

export const JDGradingSchema = new mongoose.Schema(
  {
    experience: { type: [SkillGradingSchema], default: [] },
    technicalSkills: { type: [SkillGradingSchema], default: [] },
    education: { type: [SkillGradingSchema], default: [] },
    softSkills: { type: [SkillGradingSchema], default: [] },
  },
  { _id: false }
);
