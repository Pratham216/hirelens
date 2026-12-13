import mongoose, { type Document, Schema } from "mongoose";

export interface IFlaggedCandidateLog extends Document {
  candidateId: mongoose.Types.ObjectId;
  flaggedBy: string;
  candidateName: string;
  candidateEmail: string;
  resumeLink: string;
  reason: string;
  resumeParsedData?: Record<string, unknown> | null;
  cvGrading?: Record<string, unknown> | null;
  emailSent: boolean;
  emailSentAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const FlaggedCandidateLogSchema = new Schema<IFlaggedCandidateLog>(
  {
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "JobApplication",
      required: true,
    },
    flaggedBy: { type: String, required: true },
    candidateName: { type: String },
    candidateEmail: { type: String },
    resumeLink: { type: String },
    reason: { type: String, required: true },
    resumeParsedData: { type: Schema.Types.Mixed, default: null },
    cvGrading: { type: Schema.Types.Mixed, default: null },
    emailSent: { type: Boolean, default: false, index: true },
    emailSentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

FlaggedCandidateLogSchema.index({ createdAt: -1 });
FlaggedCandidateLogSchema.index({ emailSent: 1, createdAt: 1 });

export const FlaggedCandidateLog = mongoose.model<IFlaggedCandidateLog>(
  "FlaggedCandidateLog",
  FlaggedCandidateLogSchema
);
