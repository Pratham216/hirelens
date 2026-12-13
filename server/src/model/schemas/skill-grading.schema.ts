import mongoose from "mongoose";

export const SkillGradingSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true },
    shortFormOfSkill: { type: String },
    priority: {
      type: String,
      enum: ["Very Important", "Important", "Good to Have"],
      required: true,
    },
    rating: { type: Number, required: false },
  },
  { _id: false }
);
