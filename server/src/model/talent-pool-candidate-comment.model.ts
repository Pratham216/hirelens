import mongoose, { type Document, type Model, Schema } from "mongoose";

export interface ITalentPoolCandidateComment extends Document {
  organisationId: mongoose.Types.ObjectId;
  identityKey: string;
  candidateId: mongoose.Types.ObjectId;
  text: string;
  authorUserId: mongoose.Types.ObjectId;
  authorName: string;
  authorRole: string;
  searchId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const TalentPoolCandidateCommentSchema =
  new Schema<ITalentPoolCandidateComment>(
    {
      organisationId: {
        type: Schema.Types.ObjectId,
        required: true,
      },
      identityKey: {
        type: String,
        required: true,
      },
      candidateId: {
        type: Schema.Types.ObjectId,
        required: true,
      },
      text: {
        type: String,
        required: true,
      },
      authorUserId: {
        type: Schema.Types.ObjectId,
        required: true,
      },
      authorName: {
        type: String,
        default: "",
      },
      authorRole: {
        type: String,
        default: "recruiter",
      },
      searchId: {
        type: Schema.Types.ObjectId,
        default: null,
      },
    },
    {
      collection: "talent_pool_candidate_comments",
      timestamps: true,
    }
  );

TalentPoolCandidateCommentSchema.index({
  organisationId: 1,
  identityKey: 1,
  createdAt: -1,
});

export const TalentPoolCandidateComment: Model<ITalentPoolCandidateComment> =
  mongoose.models.TalentPoolCandidateComment ||
  mongoose.model<ITalentPoolCandidateComment>(
    "TalentPoolCandidateComment",
    TalentPoolCandidateCommentSchema
  );
