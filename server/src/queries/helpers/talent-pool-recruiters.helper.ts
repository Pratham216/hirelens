import type { Types } from "mongoose";
import mongoose from "mongoose";
import { findOrganisationTeammateUserIds } from "./organisation-teammates.helper";

export async function resolveTalentPoolRecruiterIds(
  currentUserId: string,
  _currentUserEmail: string | undefined
): Promise<Types.ObjectId[]> {
  const teammateIds = await findOrganisationTeammateUserIds(currentUserId);
  if (teammateIds.length > 0) {
    return teammateIds;
  }

  return [new mongoose.Types.ObjectId(currentUserId)];
}
