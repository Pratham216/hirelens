import mongoose from "mongoose";

export const ScreeningQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["short_answer", "single_choice", "multiple_choice"],
      required: true,
    },
    options: {
      type: [String],
      default: [],
    },
    required: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);
