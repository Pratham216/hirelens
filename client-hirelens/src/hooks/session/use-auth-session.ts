import { useCallback, useState } from "react";
import {
  clearAuthCookies,
  getAccessToken,
  isAuthenticated,
} from "@/api/auth-token";
import { authService } from "@/services/auth-service";
import { notify } from "@/services/notify";

export interface ChangePasswordPayload {
  oldPassword: string;
  password: string;
  cPassword: string;
}

export interface UseAuthActionsOptions {
  redirectAfterLogout?: string;

  onPasswordChanged?: () => void;
}

export function useAuth() {
  const accessToken = getAccessToken() ?? null;
  const authenticated = isAuthenticated();

  const logout = useCallback((redirectTo = "/") => {
    clearAuthCookies();
    window.location.assign(redirectTo);
  }, []);

  return { accessToken, isAuthenticated: authenticated, logout };
}

export function useAuthActions(options: UseAuthActionsOptions = {}) {
  const { redirectAfterLogout = "/", onPasswordChanged } = options;

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const handleLogout = () => {
    authService.logout(redirectAfterLogout);
  };

  const handleChangePassword = (passwordData: ChangePasswordPayload) => {
    notify.loading("Changing password...");
    authService
      .changePassword(passwordData)
      .then((message) => {
        notify.dismiss();
        notify.success(message);
        setChangePasswordOpen(false);
        onPasswordChanged?.();
      })
      .catch((error: unknown) => {
        notify.dismiss();
        notify.error(
          error instanceof Error ? error.message : "Failed to change password."
        );
      });
  };

  return {
    logoutOpen,
    setLogoutOpen,
    changePasswordOpen,
    setChangePasswordOpen,
    handleLogout,
    handleChangePassword,
  };
}
