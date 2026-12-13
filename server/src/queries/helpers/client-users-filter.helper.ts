import type { DomainUser } from "../../types/domain-user.type";
import { findClientUserIds } from "../user-hr.queries";

export async function filterOutClientUsers(
  users: DomainUser[]
): Promise<DomainUser[]> {
  if (users.length === 0) {
    return [];
  }

  const clientIds = await findClientUserIds(users.map((user) => user._id));

  return users.filter((user) => !clientIds.has(user._id.toString()));
}
