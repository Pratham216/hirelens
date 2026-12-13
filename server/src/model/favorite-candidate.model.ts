import mongoose, { type Document, Schema } from "mongoose";

export interface IFavoriteCandidate extends Document {
  recruiterId: mongoose.Types.ObjectId;
  email: string;

  emailLower?: string;
  candidateId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const favoriteCandidateSchema = new Schema<IFavoriteCandidate>(
  {
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: true,
      index: true,
    },
    emailLower: {
      type: String,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      default: null,
    },
  },
  { timestamps: true }
);

favoriteCandidateSchema.index({ recruiterId: 1, emailLower: 1 });

favoriteCandidateSchema.index({ recruiterId: 1, email: 1 }, { unique: true });
favoriteCandidateSchema.index({ recruiterId: 1 });

export const FavoriteCandidate = mongoose.model<IFavoriteCandidate>(
  "FavoriteCandidate",
  favoriteCandidateSchema
);
