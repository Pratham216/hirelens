export function isDuplicateKeyError(error: unknown): boolean {
  const err = error as { code?: unknown; message?: unknown };
  if (err?.code === 11_000) {
    return true;
  }
  return typeof err?.message === "string" && err.message.includes("E11000");
}
