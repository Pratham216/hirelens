import { findOrganisationTeammateUserIds as findOrganisationTeammateUserIdsFromQueries } from "@queries/helpers/organisation-teammates.helper";
import type mongoose from "mongoose";

export async function findOrganisationTeammateUserIds(
  callerUserId: string
): Promise<mongoose.Types.ObjectId[]> {
  return await findOrganisationTeammateUserIdsFromQueries(callerUserId);
}
