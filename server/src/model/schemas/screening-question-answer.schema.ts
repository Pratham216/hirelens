import mongoose from "mongoose";

export const ScreeningQuestionAnswerSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      default: "",
    },
    answer: {
      type: mongoose.Schema.Types.Mixed,
      default: "",
    },
  },
  { _id: false, timestamps: true }
);
