import { findFavoriteEmailsForRecruiters } from "../engagement-favorites.queries";
import { resolveTalentPoolRecruiterIds } from "./talent-pool-recruiters.helper";

export async function findFavoriteEmailsForRecruiterFamily(
  currentUserId: string,
  currentUserEmail: string | undefined
): Promise<string[]> {
  const recruiterIds = await resolveTalentPoolRecruiterIds(
    currentUserId,
    currentUserEmail
  );
  return findFavoriteEmailsForRecruiters(recruiterIds);
}
