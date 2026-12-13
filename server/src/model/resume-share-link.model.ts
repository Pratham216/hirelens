import mongoose, { type Document, Schema } from "mongoose";

export interface IResumeShareLink extends Document {
  shortId: string;
  applicationId: mongoose.Types.ObjectId;
  organisationId: mongoose.Types.ObjectId | null;
  createdBy: mongoose.Types.ObjectId;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ResumeShareLinkSchema = new Schema<IResumeShareLink>(
  {
    shortId: { type: String, required: true, unique: true, index: true },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "JobApplication",
      required: true,
    },
    organisationId: {
      type: Schema.Types.ObjectId,
      ref: "Organisation",
      default: null,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ResumeShareLinkSchema.index({ applicationId: 1, createdBy: 1, revokedAt: 1 });

export const ResumeShareLink = mongoose.model<IResumeShareLink>(
  "ResumeShareLink",
  ResumeShareLinkSchema
);
