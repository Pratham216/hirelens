import Cookies from "js-cookie";

export interface CookieAuthSessionKeys {
  accessTokenKey: string;
  refreshTokenKey: string;
  userIdKey?: string;
}

export interface CookieAuthSession {
  getAccessToken: () => string | undefined;
  getUserId: () => string | undefined;
  isAuthenticated: () => boolean;
  clearAuthCookies: () => void;
}

export function createCookieAuthSession(
  keys: CookieAuthSessionKeys
): CookieAuthSession {
  function getAccessToken(): string | undefined {
    return Cookies.get(keys.accessTokenKey);
  }

  function isAuthenticated(): boolean {
    return Boolean(getAccessToken());
  }

  function getUserId(): string | undefined {
    if (!keys.userIdKey) {
      return undefined;
    }
    return Cookies.get(keys.userIdKey);
  }

  function expireCookie(name: string): void {
    try {
      Cookies.remove(name, {
        path: "/",
        sameSite: "None",
        secure: true,
        Partitioned: true,
      });
    } catch {
      return;
    }
    try {
      Cookies.remove(name, { path: "/", sameSite: "Lax" });
    } catch {
      return;
    }
  }

  function clearAuthCookies(): void {
    expireCookie(keys.accessTokenKey);
    expireCookie(keys.refreshTokenKey);
    if (keys.userIdKey) {
      expireCookie(keys.userIdKey);
    }
    Cookies.remove(keys.accessTokenKey, { path: "/" });
    Cookies.remove(keys.refreshTokenKey, { path: "/" });
    if (keys.userIdKey) {
      Cookies.remove(keys.userIdKey, { path: "/" });
    }
  }

  return { getAccessToken, getUserId, isAuthenticated, clearAuthCookies };
}
