import mongoose from "mongoose";

const cronJobLogSchema = new mongoose.Schema(
  {
    cronJobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CronJob",
      required: true,
      index: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    finishedAt: {
      type: Date,
    },
    durationMs: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["running", "success", "failed"],
      default: "running",
      index: true,
    },
    errorMessage: {
      type: String,
    },
    summary: {
      type: mongoose.Schema.Types.Mixed,
    },
    logs: {
      type: [String],
      default: [],
    },
    triggeredBy: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export interface ICronJobLog extends mongoose.Document {
  cronJobId: mongoose.Types.ObjectId;
  startedAt: Date;
  finishedAt?: Date;
  durationMs?: number;
  status: "running" | "success" | "failed";
  errorMessage?: string;
  summary?: unknown;
  logs: string[];
  triggeredBy?: string;
}

const CronJobLog = mongoose.model<ICronJobLog>("CronJobLog", cronJobLogSchema);

export { CronJobLog };
