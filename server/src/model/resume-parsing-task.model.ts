import mongoose, { type Document, Schema } from "mongoose";

export interface IResumeParsingTask extends Document {
  status: "pending" | "processing" | "completed" | "failed";
  fileUrl?: string;
  result?: unknown;
  error?: string;
  parserFlow?: "whitetable" | "pratham";
  durationMs?: number;

  dedupKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ResumeParsingTaskSchema = new Schema<IResumeParsingTask>(
  {
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
      required: true,
    },
    fileUrl: {
      type: String,
    },
    result: {
      type: Schema.Types.Mixed,
    },
    error: {
      type: String,
    },
    parserFlow: {
      type: String,
      enum: ["whitetable", "pratham"],
      default: "pratham",
    },
    durationMs: {
      type: Number,
    },
    dedupKey: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

ResumeParsingTaskSchema.index({ dedupKey: 1 }, { unique: true, sparse: true });

export const ResumeParsingTask = mongoose.model<IResumeParsingTask>(
  "ResumeParsingTask",
  ResumeParsingTaskSchema
);
