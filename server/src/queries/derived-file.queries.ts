import { DerivedFile } from "../model/derived-file.model";

export function findDerivedFileBySourceKey(sourceKey: string) {
  return DerivedFile.findOne({ sourceKey }).lean();
}

export function markDerivedFileConverting(sourceKey: string) {
  return DerivedFile.findOneAndUpdate(
    { sourceKey },
    { $set: { status: "converting", error: null } },
    { upsert: true, new: true }
  );
}

export function markDerivedFileReady(sourceKey: string, derivedKey: string) {
  return DerivedFile.updateOne(
    { sourceKey },
    { $set: { status: "ready", derivedKey, error: null } }
  );
}

export function markDerivedFileFailed(sourceKey: string, error: string) {
  return DerivedFile.updateOne(
    { sourceKey },
    { $set: { status: "failed", error } }
  );
}

export function deleteDerivedFileBySourceKey(sourceKey: string) {
  return DerivedFile.deleteOne({ sourceKey });
}
