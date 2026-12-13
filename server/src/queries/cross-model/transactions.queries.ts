import type { SaveOptions } from "mongoose";

interface MaybeMongooseDoc {
  isNew?: boolean;
  modifiedPaths?: () => string[];
  save: (options?: SaveOptions) => Promise<unknown>;
}

export function saveDocument<T extends MaybeMongooseDoc>(
  doc: T,
  options?: SaveOptions
): ReturnType<T["save"]> {
  if (
    doc.isNew === false &&
    typeof doc.modifiedPaths === "function" &&
    doc.modifiedPaths().length === 0
  ) {
    return Promise.resolve(doc) as ReturnType<T["save"]>;
  }
  return doc.save(options) as ReturnType<T["save"]>;
}

export function nonEmptySet(
  fields: Record<string, unknown>
): Record<string, unknown> | null {
  const cleaned = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined)
  );
  return Object.keys(cleaned).length > 0 ? cleaned : null;
}

export interface UpsertedTaskRow {
  row: {
    _id: { toString(): string };
    status: string;
    createdAt: Date;
  };
  created: boolean;
}

interface DedupTaskOutcome {
  value: UpsertedTaskRow["row"] | null;
  lastErrorObject?: { updatedExisting?: boolean };
}

interface DedupTaskModel {
  findOneAndUpdate(
    filter: { dedupKey: string },
    update: { $setOnInsert: Record<string, unknown> },
    options: {
      upsert: true;
      new: true;
      lean: true;
      includeResultMetadata: true;
    }
  ): { exec(): Promise<DedupTaskOutcome> };
}

export async function upsertTaskByDedupKey(
  _label: string,
  model: DedupTaskModel,
  dedupKey: string,
  setOnInsert: Record<string, unknown>
): Promise<UpsertedTaskRow> {
  const outcome = await model
    .findOneAndUpdate(
      { dedupKey },
      { $setOnInsert: { ...setOnInsert, dedupKey, status: "pending" } },
      { upsert: true, new: true, lean: true, includeResultMetadata: true }
    )
    .exec();
  return {
    row: outcome.value as UpsertedTaskRow["row"],
    created: outcome.lastErrorObject?.updatedExisting !== true,
  };
}
