import { paths } from "@/routes/route-paths";
import { clearAuthCookies, getAccessToken } from "@/api/auth-token";
import { apiClient } from "@/api/client/api-client";
import { captureError } from "@/services/analytics";
import { extractApiErrorMessage } from "@/utils/error/extract";

interface ChangePasswordData {
  oldPassword: string;
  password: string;
  cPassword: string;
}

interface ChangePasswordResponse {
  statusCode: number;
  message: string;
}

const failChangePassword = (message: string): never => {
  throw new Error(message);
};

export const authService = {
  async logout(redirectTo = "/"): Promise<void> {
    const accessToken = getAccessToken();

    if (!accessToken) {
      window.location.assign(redirectTo);
      return;
    }
    await apiClient
      .post("/auth/logout", {
        maxBodyLength: Number.POSITIVE_INFINITY,
      })
      .then(
        () => {
          clearAuthCookies();
          window.location.assign(redirectTo);
        },
        (err) => {
          captureError(err, { method: "authService.logout" });
        }
      );
  },

  async changePassword(passwordData: ChangePasswordData): Promise<string> {
    const accessToken = getAccessToken();

    if (!accessToken) {
      window.location.assign(paths.signIn());
      return failChangePassword("Not authenticated");
    }

    return await apiClient
      .post<ChangePasswordResponse>("/auth/change-password", passwordData, {
        maxBodyLength: Number.POSITIVE_INFINITY,
      })
      .then(
        (response) => {
          if (response.data.statusCode === 200) {
            clearAuthCookies();
            return "Password changed successfully.";
          }
          return failChangePassword(
            response.data.message || "Failed to change password."
          );
        },
        (err) => {
          captureError(err, { method: "authService.changePassword" });
          return failChangePassword(
            extractApiErrorMessage(
              err,
              "Failed to change password. Please try again."
            )
          );
        }
      );
  },

  async submitPremiumRequest(): Promise<boolean> {
    const accessToken = getAccessToken();

    if (!accessToken) {
      return false;
    }
    return await apiClient
      .post("/auth/premiumEmail", {
        maxBodyLength: Number.POSITIVE_INFINITY,
      })
      .then(
        () => true,
        (err) => {
          captureError(err, { method: "authService.submitPremiumRequest" });
          return false;
        }
      );
  },
};
