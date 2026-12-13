import { useAppForm } from "@hirelens/client-utils/app-form";
import { useNavigate } from "react-router-dom";
import { paths } from "@/routes/route-paths";
import { AUTH_FORM_VALIDATION } from "@/schemas/form-validation-defaults";
import type { SignInFormData } from "@/schemas/sign-in-sign-in-schema";
import {
  SIGN_IN_FORM_DEFAULTS,
  signInFormSchema,
} from "@/schemas/sign-in-sign-in-schema";
import { signInApi } from "@/services/sign-in-auth-api";
import type { AuthResponse } from "@/types/auth";
import { extractApiErrorMessage } from "@/utils/error/extract";
import { useSessionSwitch } from "./use-session-switch";

export interface BaseSignInFormConfig {
  finalize: (
    data: SignInFormData,
    response: AuthResponse
  ) => Promise<string | null>;
}

export function useBaseSignInForm({ finalize }: BaseSignInFormConfig) {
  const navigate = useNavigate();
  const form = useAppForm<SignInFormData>(
    signInFormSchema,
    SIGN_IN_FORM_DEFAULTS,
    {
      ...AUTH_FORM_VALIDATION,
    }
  );

  const fail = (err: unknown) => {
    form.setError("root", { message: extractApiErrorMessage(err) });
  };

  const complete = (data: SignInFormData, response: AuthResponse) =>
    finalize(data, response).then((finalizeError) => {
      if (finalizeError) {
        form.setError("root", { message: finalizeError });
      }
    }, fail);

  const sessionSwitch = useSessionSwitch({
    complete: (response) => complete(form.getValues(), response),
    fail,
  });

  const onSubmit = async (data: SignInFormData) => {
    await signInApi(data).then((response) => {
      if ("newAccount" in response) {
        navigate(paths.otp(), {
          state: {
            email: response.email,
            isForgotPassword: false,
            isNewAccount: true,
          },
        });
        return undefined;
      }
      if ("conflict" in response) {
        sessionSwitch.start({
          token: response.pendingSessionToken,
          otpRequired: response.otpRequired,
          reason: response.reason,
        });
        return undefined;
      }
      return complete(data, response);
    }, fail);
  };

  return {
    form,
    onSubmit,
    sessionSwitch: sessionSwitch.state,
  };
}
