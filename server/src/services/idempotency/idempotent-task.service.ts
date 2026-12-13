export interface IdempotentTaskRow {
  _id: { toString(): string };
  status: string;
  createdAt: Date;
}

type IdempotentDispatchReason = "new" | "retry" | "stale";

export interface IdempotentTaskOptions<TRow extends IdempotentTaskRow> {
  upsert: () => Promise<{ row: TRow; created: boolean }>;

  dispatch: (row: TRow, reason: IdempotentDispatchReason) => Promise<void>;

  staleMs: number;
  now?: Date;
}

export async function acquireIdempotentTask<TRow extends IdempotentTaskRow>(
  options: IdempotentTaskOptions<TRow>
): Promise<{ row: TRow; dispatched: boolean }> {
  const { row, created } = await options.upsert();
  const now = options.now ?? new Date();

  if (created) {
    await options.dispatch(row, "new");
    return { row, dispatched: true };
  }
  if (row.status === "completed") {
    return { row, dispatched: false };
  }
  if (row.status === "failed") {
    await options.dispatch(row, "retry");
    return { row, dispatched: true };
  }
  const ageMs = now.getTime() - new Date(row.createdAt).getTime();
  if (ageMs < options.staleMs) {
    return { row, dispatched: false };
  }

  await options.dispatch(row, "stale");
  return { row, dispatched: true };
}
