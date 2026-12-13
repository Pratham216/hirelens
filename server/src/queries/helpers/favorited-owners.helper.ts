import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { findFavoritedOwnerIdsByEmail } from "../engagement-favorites.queries";

export async function buildFavoritedOwnerIdsByEmail(
  emails: string[],
  recruiterUserIds: Array<{ toString(): string }>
): Promise<Map<string, Set<string>>> {
  const normalized = emails.map((e) => normalizeEmailLower(e)).filter(Boolean);
  if (normalized.length === 0 || recruiterUserIds.length === 0) {
    return new Map();
  }

  return await findFavoritedOwnerIdsByEmail(normalized, recruiterUserIds);
}
