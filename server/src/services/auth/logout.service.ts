import { revokeUserSessions } from "@queries/user.queries";

export async function revokeSessionsForLogout(
  userId: string
): Promise<boolean> {
  const hrUser = await revokeUserSessions(userId);
  return hrUser !== null;
}
