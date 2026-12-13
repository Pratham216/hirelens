import mongoose, { type Document, Schema } from "mongoose";

export interface IGradingTask extends Document {
  jobId: mongoose.Types.ObjectId;
  status: "pending" | "processing" | "completed" | "failed";
  result?: unknown;
  error?: string;

  dedupKey?: string;
  applicationIds?: string[];
  heartbeatAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const GradingTaskSchema = new Schema<IGradingTask>(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "JobDescription",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
      required: true,
    },
    result: {
      type: Schema.Types.Mixed,
    },
    error: {
      type: String,
    },
    dedupKey: {
      type: String,
    },
    applicationIds: {
      type: [String],
      default: undefined,
    },
    heartbeatAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

GradingTaskSchema.index({ jobId: 1, createdAt: -1 });

GradingTaskSchema.index({ dedupKey: 1 }, { unique: true, sparse: true });

GradingTaskSchema.index({ status: 1, heartbeatAt: 1 });

export const GradingTask = mongoose.model<IGradingTask>(
  "GradingTask",
  GradingTaskSchema
);
