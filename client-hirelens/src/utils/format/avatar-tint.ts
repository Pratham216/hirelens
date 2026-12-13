/** Soft background + strong text pairs from the theme, for initials avatars. */
const AVATAR_TINTS = [
  "bg-brand-100 text-brand-700",
  "bg-signal-100 text-signal-700",
  "bg-info-100 text-info-700",
  "bg-success-100 text-success-700",
  "bg-warning-100 text-warning-700",
  "bg-danger-100 text-danger-700",
  "bg-peach-100 text-peach-600",
] as const;

/** Same name always gets the same colour, on every screen. */
export function avatarTint(name: string | null | undefined): string {
  const key = (name ?? "").trim().toLowerCase();
  let hash = 0;
  for (const ch of key) {
    hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
  }
  return AVATAR_TINTS[hash % AVATAR_TINTS.length] ?? AVATAR_TINTS[0];
}
