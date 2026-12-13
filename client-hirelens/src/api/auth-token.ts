import { createCookieAuthSession } from "@hirelens/api-client/create-cookie-auth-session";
import { STORAGE_KEYS } from "@/constants/storage-keys";

export const { getAccessToken, getUserId, isAuthenticated, clearAuthCookies } =
  createCookieAuthSession({
    accessTokenKey: STORAGE_KEYS.ACCESS_TOKEN,
    refreshTokenKey: STORAGE_KEYS.REFRESH_TOKEN,
    userIdKey: "user_id",
  });
