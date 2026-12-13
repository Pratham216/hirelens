import mongoose from "mongoose";

export function toObjectIdOrNull(id: unknown): mongoose.Types.ObjectId | null {
  const str = String(id);
  if (!mongoose.isValidObjectId(str)) {
    return null;
  }
  return new mongoose.Types.ObjectId(str);
}
