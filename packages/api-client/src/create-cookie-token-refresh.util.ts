import axios from "axios";
import Cookies from "js-cookie";
import { resolveRefreshUrl } from "./resolve-refresh-url.util";

interface CreateCookieTokenRefreshOptions {
  baseUrl: string;
  refreshPath: string;
  accessTokenCookie: string;
  isSessionReplacedError: (error: unknown) => boolean;
}

interface RefreshTokens {
  access_token?: string;
  refresh_token?: string;
}

export interface RefreshOutcome {
  token: string | null;
  replaced: boolean;
}

const REFRESH_LOCK_PREFIX = "hirelens-token-refresh";

function withCrossTabLock(
  name: string,
  task: () => Promise<RefreshOutcome>
): Promise<RefreshOutcome> {
  const locks = typeof navigator === "undefined" ? undefined : navigator.locks;
  if (!locks || typeof locks.request !== "function") {
    return task();
  }
  return locks.request(name, task).then((outcome) => outcome);
}

export function createCookieTokenRefresh({
  baseUrl,
  refreshPath,
  accessTokenCookie,
  isSessionReplacedError,
}: CreateCookieTokenRefreshOptions): (
  staleToken?: string
) => Promise<RefreshOutcome> {
  const refreshUrl = resolveRefreshUrl(baseUrl, refreshPath);
  const lockName = `${REFRESH_LOCK_PREFIX}:${accessTokenCookie}`;
  let refreshInFlight: Promise<RefreshOutcome> | null = null;
  let refreshFailed = false;

  const refreshOnce = async (staleToken?: string): Promise<RefreshOutcome> => {
    const latest = Cookies.get(accessTokenCookie);
    if (!latest) {
      return { token: null, replaced: false };
    }
    if (staleToken && latest !== staleToken) {
      return { token: latest, replaced: false };
    }
    await axios.post<{ data?: RefreshTokens }>(refreshUrl, null, {
      withCredentials: true,
    });
    return { token: Cookies.get(accessTokenCookie) ?? null, replaced: false };
  };

  return (staleToken?: string): Promise<RefreshOutcome> => {
    const hasSession = Boolean(Cookies.get(accessTokenCookie));
    if (!hasSession || refreshFailed) {
      return Promise.resolve({ token: null, replaced: false });
    }

    if (refreshInFlight) {
      return refreshInFlight;
    }

    refreshInFlight = withCrossTabLock(lockName, () => refreshOnce(staleToken))
      .then((outcome) => {
        if (!outcome.token) {
          refreshFailed = true;
        }
        return outcome;
      })
      .catch((error: unknown) => {
        refreshFailed = true;
        return { token: null, replaced: isSessionReplacedError(error) };
      })
      .finally(() => {
        refreshInFlight = null;
      });

    return refreshInFlight;
  };
}
