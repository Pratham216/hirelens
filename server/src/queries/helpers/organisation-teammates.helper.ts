import mongoose from "mongoose";
import {
  findTeammateUserIdsByOrgId,
  findUserHrOrgId,
} from "../user-hr.queries";

export async function findOrganisationTeammateUserIds(
  callerUserId: string
): Promise<mongoose.Types.ObjectId[]> {
  const callerObjectId = new mongoose.Types.ObjectId(callerUserId);
  const callerOrgId = await findUserHrOrgId(callerObjectId);

  if (!callerOrgId) {
    return [callerObjectId];
  }

  const teammates = await findTeammateUserIdsByOrgId(callerOrgId);

  const ids = teammates
    .map((mate) => mate as mongoose.Types.ObjectId)
    .filter((id): id is mongoose.Types.ObjectId => Boolean(id?.toString()));
  if (!ids.some((id) => id.toString() === callerObjectId.toString())) {
    ids.push(callerObjectId);
  }
  return ids;
}
