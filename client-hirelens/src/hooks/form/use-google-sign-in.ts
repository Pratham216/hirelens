import { useState } from "react";
import { useClearUser } from "@/hooks/query/use-user";
import { googleSignInApi } from "@/services/sign-in-auth-api";
import type { AuthResponse } from "@/types/auth";
import { extractApiErrorMessage } from "@/utils/error/extract";
import { finalizeHireLensSignIn } from "./auth-sign-in-form";
import { useSessionSwitch } from "./use-session-switch";

export function useGoogleSignIn() {
  const clearUser = useClearUser();
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const fail = (err: unknown) => {
    setError(extractApiErrorMessage(err));
    setIsBusy(false);
  };

  const complete = async (response: AuthResponse) => {
    const message = await finalizeHireLensSignIn(response, clearUser);
    if (message) {
      setError(message);
      setIsBusy(false);
    }
  };

  const sessionSwitch = useSessionSwitch({
    complete: (response) => complete(response).catch(fail),
    fail,
  });

  const onCredential = async (accessToken: string) => {
    setError(null);
    setIsBusy(true);
    try {
      const response = await googleSignInApi(accessToken);
      if ("newAccount" in response) {
        // Google accounts are already verified; this shouldn't happen.
        setIsBusy(false);
        return;
      }
      if ("conflict" in response) {
        setIsBusy(false);
        sessionSwitch.start({
          token: response.pendingSessionToken,
          otpRequired: response.otpRequired,
          reason: response.reason,
        });
        return;
      }
      await complete(response);
    } catch (err) {
      fail(err);
    }
  };

  return {
    onCredential,
    onGoogleError: () =>
      setError("Google sign-in was cancelled or failed. Please try again."),
    error,
    isBusy,
    sessionSwitch: sessionSwitch.state,
  };
}
