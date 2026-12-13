import {
  endUserSessions,
  findUsersWithRefreshTokens,
} from "@queries/user.queries";
import { DAILY_SIGN_OUT_SESSION_ID } from "../../constants/login-activity.constants";
import { invalidateCachedAuthUser } from "../../utils/auth-user-cache.util";
import { trackLoginEvent } from "./login-activity.service";
import { isLiveRefreshToken } from "./session-tokens.service";

const NO_REQUEST_CONTEXT = { ip: "", userAgent: "", deviceId: "" };

export async function signOutAllRecruiters(): Promise<{ signedOut: number }> {
  const users = await findUsersWithRefreshTokens();
  const live = users.filter((user) => isLiveRefreshToken(user.refresh_token));
  if (live.length === 0) {
    return { signedOut: 0 };
  }
  await endUserSessions(
    live.map((user) => user._id),
    DAILY_SIGN_OUT_SESSION_ID
  );
  for (const user of live) {
    const userId = String(user._id);
    await invalidateCachedAuthUser(userId);
    await trackLoginEvent({
      userId,
      email: user.email ?? "",
      type: "sign_out",
      method: "daily_sign_out",
      context: NO_REQUEST_CONTEXT,
      replacedSessionId: user.active_session_id ?? "",
    });
  }
  return { signedOut: live.length };
}
