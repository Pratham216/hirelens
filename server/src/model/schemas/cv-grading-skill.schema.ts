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
    /** Set when HR overrides the AI rating; keeps the AI's original value. */
    hr_override: {
      type: new mongoose.Schema(
        {
          original_criteria: { type: String },
          by: { type: String },
          at: { type: Date },
        },
        { _id: false }
      ),
      required: false,
    },
  },
  { _id: false }
);
