import type { UseFormReturn } from "react-hook-form";
import { clearAuthCookies } from "@/api/auth-token";
import { apiClient } from "@/api/client/api-client";
import { USER_ROLES } from "@/constants/user-roles";
import { useClearUser } from "@/hooks/query/use-user";
import { paths } from "@/routes/route-paths";
import type { SignInFormData } from "@/schemas/sign-in-sign-in-schema";
import { handleSignInSuccess } from "@/services/sign-in-auth-api";
import type { AuthResponse } from "@/types/auth";
import type { UserData } from "@/types/user";
import { useBaseSignInForm } from "./use-base-sign-in-form";
import type { SessionSwitchState } from "./use-session-switch";

export interface UseSignInFormReturn {
  form: UseFormReturn<SignInFormData>;
  onSubmit: (data: SignInFormData) => Promise<void>;
  sessionSwitch: SessionSwitchState;
}

/** Finishes a successful sign-in; returns an error message to show, if any. */
export async function finalizeHireLensSignIn(
  response: AuthResponse,
  clearUser: () => void
): Promise<string | null> {
  handleSignInSuccess(response);

  const res = await apiClient.get<{ data: UserData }>("/auth/userinformation");
  const user = res.data.data;

  if (user?.role === USER_ROLES.CLIENT) {
    clearAuthCookies();
    clearUser();
    return "This account is for the client portal. Please sign in using your agency portal link.";
  }

  window.location.assign(paths.dashboard());
  return null;
}

export const useSignInForm = (): UseSignInFormReturn => {
  const clearUser = useClearUser();

  const finalizeSignIn = (_data: SignInFormData, response: AuthResponse) =>
    finalizeHireLensSignIn(response, clearUser);

  return useBaseSignInForm({ finalize: finalizeSignIn });
};
