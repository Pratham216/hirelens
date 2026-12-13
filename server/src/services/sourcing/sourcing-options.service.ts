import {
  addSourcingOptionForUser,
  findSourcingOptionsForUser,
  removeSourcingOptionForUser,
  renameSourcingOptionForUser,
} from "@queries/sourcing-options.queries";

export async function getSourcingOptionsForUser(
  userId: string
): Promise<Awaited<ReturnType<typeof findSourcingOptionsForUser>>> {
  return await findSourcingOptionsForUser(userId);
}

export async function createSourcingOptionForUser(
  userId: string,
  name: string
): Promise<Awaited<ReturnType<typeof addSourcingOptionForUser>>> {
  return await addSourcingOptionForUser(userId, name);
}

export async function renameSourcingOptionForUserFlow(
  userId: string,
  id: string,
  name: string
): Promise<Awaited<ReturnType<typeof renameSourcingOptionForUser>>> {
  return await renameSourcingOptionForUser(userId, id, name);
}

export async function removeSourcingOptionForUserFlow(
  userId: string,
  id: string
): Promise<Awaited<ReturnType<typeof removeSourcingOptionForUser>>> {
  return await removeSourcingOptionForUser(userId, id);
}
