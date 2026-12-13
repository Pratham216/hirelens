import { useAppForm } from "@hirelens/client-utils/app-form";
import type { UseFormReturn, UseFormSetError } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { paths } from "@/routes/route-paths";
import type { ForgotPasswordFormData } from "@/schemas/forgot-password-forgot-password-schema";
import {
  FORGOT_PASSWORD_FORM_DEFAULTS,
  forgotPasswordSchema,
} from "@/schemas/forgot-password-forgot-password-schema";
import { AUTH_FORM_VALIDATION } from "@/schemas/form-validation-defaults";
import type { NewPasswordFormData } from "@/schemas/new-password-new-password-schema";
import { notify } from "@/services/notify";
import {
  forgotPasswordApi,
  resetPasswordApi,
} from "@/services/sign-in-auth-api";
import { extractApiErrorMessage } from "@/utils/error/extract";

export interface UseForgotPasswordFormReturn {
  form: UseFormReturn<ForgotPasswordFormData>;
  onSubmit: (data: ForgotPasswordFormData) => Promise<void>;
}

export const useForgotPasswordForm = (): UseForgotPasswordFormReturn => {
  const navigate = useNavigate();
  const form = useAppForm<ForgotPasswordFormData>(
    forgotPasswordSchema,
    FORGOT_PASSWORD_FORM_DEFAULTS,
    { ...AUTH_FORM_VALIDATION }
  );

  const onSubmit = async (data: ForgotPasswordFormData) => {
    await forgotPasswordApi(data).then(
      (response) => {
        notify.success(response.message);
        navigate(paths.otp(), {
          state: { email: data.email, isForgotPassword: true },
        });
      },
      (err) => {
        form.setError("root", { message: extractApiErrorMessage(err) });
      }
    );
  };

  return { form, onSubmit };
};

export interface UseNewPasswordSubmitProps {
  email: string;
  setError: UseFormSetError<NewPasswordFormData>;
}

export const useNewPasswordSubmit = ({
  email,
  setError,
}: UseNewPasswordSubmitProps) => {
  const navigate = useNavigate();

  const onSubmit = async (data: NewPasswordFormData) => {
    notify.loading("Resetting password...");
    await resetPasswordApi(data, email).then(
      (response) => {
        notify.dismiss();
        notify.success(response.message);
        navigate(paths.signIn());
      },
      (error) => {
        notify.dismiss();
        const errorMessage = extractApiErrorMessage(error);
        notify.error(errorMessage);
        setError("root", { message: errorMessage });
      }
    );
  };

  return { onSubmit };
};
