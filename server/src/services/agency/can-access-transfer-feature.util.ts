import { findOrganisationTeammateUserIds } from "@services/organisation/find-organisation-teammate-user-ids.service";

export const canAccessTransferFeature = async (
  userId: string | undefined
): Promise<boolean> => {
  if (!userId) {
    return false;
  }
  const teammates = await findOrganisationTeammateUserIds(userId);
  return teammates.length >= 2;
};
