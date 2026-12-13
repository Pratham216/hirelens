export function parseProfileIndex(profileIndex: unknown): number {
  const parsed = Number.parseInt(String(profileIndex ?? "0"), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}
