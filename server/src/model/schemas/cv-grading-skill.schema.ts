import mongoose from "mongoose";

export const CVGradingSkillSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true },
    priority: {
      type: String,
      enum: ["Very Important", "Important", "Good to Have"],
      required: true,
    },
    criteria: {
      type: String,
      enum: ["Exceeds", "Meets", "Partial", "Does Not Meet"],
      required: true,
    },
    description: { type: String },
    detailed_evidence: { type: String },
    tailored_actionable: { type: [String] },
    task_action_result: { type: [String] },
    missing_elements: { type: [String] },
  },
  { _id: false }
);
