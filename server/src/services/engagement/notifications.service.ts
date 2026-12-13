import {
  clearNotificationsForUser,
  countUnreadNotifications,
  findNotificationsForUser,
  markNotificationsReadForUser,
} from "@queries/engagement-notifications.queries";

export async function clearNotificationsForUserFlow(
  userId: string
): Promise<Awaited<ReturnType<typeof clearNotificationsForUser>>> {
  return await clearNotificationsForUser(userId);
}

export async function getNotificationsForUserFlow(
  userId: string,
  limit: unknown
): Promise<Awaited<ReturnType<typeof findNotificationsForUser>>> {
  return await findNotificationsForUser(userId, limit);
}

export async function countUnreadNotificationsFlow(
  userId: string
): Promise<number> {
  return await countUnreadNotifications(userId);
}

export async function markNotificationsReadForUserFlow(
  userId: string,
  ids: unknown
): Promise<Awaited<ReturnType<typeof markNotificationsReadForUser>>> {
  return await markNotificationsReadForUser(userId, ids);
}
