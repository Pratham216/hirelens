import {
  findJobIdsAddedByUser,
  rewriteSourcedFromTag,
  shouldSkipSourcingCascade,
} from "@queries/sourcing-options.queries";

export async function cascadeSourcingOptionRename(params: {
  userId: string;
  oldName: string;
  newName: string;
}): Promise<void> {
  const { userId, oldName, newName } = params;
  if (shouldSkipSourcingCascade(oldName, newName)) {
    return;
  }
  const jobIds = await findJobIdsAddedByUser(userId);

  if (jobIds.length > 0) {
    await rewriteSourcedFromTag(jobIds, oldName, newName);
  }
}
