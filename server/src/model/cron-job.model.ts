import mongoose from "mongoose";

const cronJobSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    schedule: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "paused"],
      default: "paused",
    },
    handlerKey: {
      type: String,
      required: true,
      index: true,
    },
    lastRun: {
      type: Date,
    },
    nextRun: {
      type: Date,
    },

    lastStatus: {
      type: String,
      enum: ["idle", "running", "succeeded", "failed"],
      default: "idle",
    },
    lastError: {
      type: String,
      default: null,
    },
    lastFinishedAt: {
      type: Date,
    },
    createdBy: {
      type: String,
    },
    config: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

const CronJob = mongoose.model("CronJob", cronJobSchema);

export { CronJob };
