import mongoose, { type Document, type Model, Schema } from "mongoose";
import type { TalentPoolEmbeddingMeta } from "../types/talent-pool-embedding-meta.type";
import type { TalentPoolSearchKeys } from "../utils/talent-pool-search-keys.util";

export interface ITalentPoolCandidate extends Document {
  organisationId: mongoose.Types.ObjectId | null;
  identityKey: string;
  applicationId?: string;
  sourceChannel?: string;
  appliedOn?: Date;
  candidateProfile: Record<string, unknown>;
  search: TalentPoolSearchKeys;
  embedding?: Buffer;
  embeddingMeta?: TalentPoolEmbeddingMeta;
  indexStatus: "pending" | "processing" | "indexed" | "failed";
  indexError?: string;
  uploadFileName?: string;
  uploadedBy?: mongoose.Types.ObjectId;
  uploadParsedResume?: unknown;
  indexVersion?: {
    taxonomyVersion: string;
    promptVersion: string;
    model: string;
  };
  parserBugs?: {
    code: string;
    message: string;
    loggedAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const TalentPoolCandidateSchema = new Schema<ITalentPoolCandidate>(
  {
    organisationId: {
      type: Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    identityKey: {
      type: String,
      required: true,
      index: true,
    },
    applicationId: {
      type: String,
    },
    sourceChannel: {
      type: String,
      default: "Job application",
    },
    appliedOn: {
      type: Date,
      index: true,
    },
    candidateProfile: {
      type: Schema.Types.Mixed,
      required: true,
    },
    search: {
      title_ids: [{ type: String, index: true }],
      primary_department_ids: [{ type: String, index: true }],
      secondary_department_ids: [{ type: String }],
      sub_departments: [{ type: String, index: true }],
      specializations: [{ type: String }],
      primary_industry_ids: [{ type: String, index: true }],
      secondary_industry_ids: [{ type: String }],
      sub_industry_ids: [{ type: String, index: true }],
      company_sectors: [{ type: String }],
      seniority_levels: [{ type: String, index: true }],
      skills: [{ type: String, index: true }],
      experience_months: { type: Number, index: true },
      internship_months: { type: Number },
      current_city: { type: String, index: true },
      current_state: { type: String },
      current_tier: { type: String },
      preferred_cities: [{ type: String }],
      current_ctc_lpa: { type: Number, index: true },
      expected_ctc_lpa: { type: Number, index: true },
      notice_period_days: { type: Number, index: true },
      highest_qualification_group: { type: String },
      applied_on: { type: String },
      has_phone: { type: Boolean },
      has_email: { type: Boolean },
      has_proof_of_work: { type: Boolean },
    },
    embedding: {
      type: Buffer,
      select: false,
    },
    embeddingMeta: {
      model: { type: String },
      dims: { type: Number },
      textHash: { type: String },
      embeddedAt: { type: Date },
    },
    indexStatus: {
      type: String,
      enum: ["pending", "processing", "indexed", "failed"],
      default: "indexed",
      index: true,
    },
    indexError: {
      type: String,
    },
    uploadFileName: {
      type: String,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
    },
    uploadParsedResume: {
      type: Schema.Types.Mixed,
      select: false,
    },
    indexVersion: {
      taxonomyVersion: { type: String, default: "2.0" },
      promptVersion: { type: String, default: "indexing-v3" },
      model: { type: String, default: "gpt-6-luna" },
    },
    parserBugs: [
      {
        code: { type: String },
        message: { type: String },
        loggedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    collection: "talent_pool_candidates",
    timestamps: true,
  }
);

TalentPoolCandidateSchema.index(
  { organisationId: 1, identityKey: 1 },
  { unique: true }
);
TalentPoolCandidateSchema.index({ organisationId: 1, indexStatus: 1 });
TalentPoolCandidateSchema.index({
  organisationId: 1,
  indexStatus: 1,
  appliedOn: -1,
});

export const TalentPoolCandidate: Model<ITalentPoolCandidate> =
  mongoose.models.TalentPoolCandidate ||
  mongoose.model<ITalentPoolCandidate>(
    "TalentPoolCandidate",
    TalentPoolCandidateSchema
  );
