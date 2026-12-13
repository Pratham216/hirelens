export function splitLocationTokensExpression(
  field: string,
  opts?: { lower?: boolean }
): Record<string, unknown> {
  const trimmed = { $trim: { input: "$$loc" } };
  return {
    $map: {
      input: {
        $filter: {
          input: { $split: [{ $ifNull: [field, ""] }, ","] },
          as: "loc",
          cond: { $ne: [{ $trim: { input: "$$loc" } }, ""] },
        },
      },
      as: "loc",
      in: opts?.lower ? { $toLower: trimmed } : trimmed,
    },
  };
}

export interface CountBucket {
  _id?: unknown;
  count?: unknown;
}

function bucketCount(bucket: CountBucket): number {
  return typeof bucket?.count === "number" ? bucket.count : 0;
}

export function mergeBucketsInto(
  target: Record<string, number>,
  buckets: CountBucket[],
  keyOf: (id: unknown) => string | null
): void {
  for (const bucket of buckets) {
    const key = keyOf(bucket._id);
    if (key === null) {
      continue;
    }
    target[key] = (target[key] ?? 0) + bucketCount(bucket);
  }
}

export function bucketsToRows(
  buckets: CountBucket[],
  keyOf: (id: unknown) => string | null,
  sort = false
): Array<{ _id: string; count: number }> {
  const rows: Array<{ _id: string; count: number }> = [];
  for (const bucket of buckets) {
    const key = keyOf(bucket._id);
    if (key === null) {
      continue;
    }
    rows.push({ _id: key, count: bucketCount(bucket) });
  }
  if (sort) {
    rows.sort((a, b) => {
      if (a._id === b._id) {
        return 0;
      }
      return a._id < b._id ? -1 : 1;
    });
  }
  return rows;
}
