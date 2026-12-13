import { createApiClient } from "@hirelens/api-client/create-api-client";
import { clearAuthCookies } from "@/api/auth-token";
import { API_BASE_URL } from "@/api/url";
import { paths } from "@/routes/route-paths";
import {
  markSessionReplaced,
  SESSION_REPLACED_CODE,
} from "@/utils/storage/keys";

let authRedirectArmed = true;

function redirectOnce(to: string): void {
  if (!authRedirectArmed) {
    return;
  }
  authRedirectArmed = false;
  window.location.assign(to);
}

const isPublicPage = (_pathname: string): boolean => false;

export const apiClient = createApiClient({
  baseUrl: API_BASE_URL,
  refreshPath: "/auth/refresh",
  sessionReplacedCode: SESSION_REPLACED_CODE,
  onSessionReplaced: () => {
    clearAuthCookies();
    markSessionReplaced();
    const { pathname } = window.location;
    if (!(pathname.startsWith("/admin") || isPublicPage(pathname))) {
      redirectOnce(paths.signIn());
    }
  },
  onUnauthorized: () => {
    clearAuthCookies();
    const { pathname } = window.location;
    if (
      pathname !== paths.signIn() &&
      !pathname.startsWith("/admin") &&
      !isPublicPage(pathname)
    ) {
      redirectOnce(paths.signIn());
    }
  },
});
