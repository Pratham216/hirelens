import mongoose, { type Document, Schema } from "mongoose";

type DerivedFileStatus = "converting" | "ready" | "failed";

export interface IDerivedFile extends Document {
  sourceKey: string;
  derivedKey: string | null;
  status: DerivedFileStatus;
  error?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const DerivedFileSchema = new Schema<IDerivedFile>(
  {
    sourceKey: { type: String, required: true, unique: true, index: true },
    derivedKey: { type: String, default: null },
    status: {
      type: String,
      enum: ["converting", "ready", "failed"],
      default: "converting",
      index: true,
    },
    error: { type: String, default: null },
  },
  { timestamps: true }
);

export const DerivedFile = mongoose.model<IDerivedFile>(
  "DerivedFile",
  DerivedFileSchema
);
