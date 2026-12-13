import { Controller } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { SubmitButton } from "@/components/actions/action-composites";
import { TextInput } from "@/components/forms/auth-text-input";
import { ErrorMessage } from "@/components/forms/error-message";
import { KeyRound } from "lucide-react";
import {
  AuthFormHeader,
  BackToSignIn,
} from "@/components/content/auth-form-header";
import { useDashboardRedirect } from "@/hooks/nav/use-redirects";
import { AUTH_FEATURES } from "@/constants/auth-features.constants";
import { paths } from "@/routes/route-paths";
import { AuthBanner } from "../../components/content/auth-banner";
import { AuthLayout } from "../../components/content/auth-layout";
import { useForgotPasswordForm } from "../../hooks/form/auth-password-forms";

function ForgotPassword() {
  const navigate = useNavigate();
  const { form, onSubmit } = useForgotPasswordForm();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const { dashboardRedirectTo } = useDashboardRedirect();

  if (dashboardRedirectTo) {
    return <Navigate to={dashboardRedirectTo} />;
  }


  return (
    <AuthLayout
      banner={
        <AuthBanner
          features={AUTH_FEATURES}
          onLinkClick={() => navigate(paths.signIn())}
          tagline="Screen resumes against your job requirements, with evidence."
          type="forgotpassword"
        />
      }
    >
      <AuthFormHeader
        icon={KeyRound}
        subtitle="Enter the email you signed up with and we'll send you a one-time code to reset your password."
        title="Forgot your password?"
      />

      <form
        className="flex w-full flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <TextInput
              onChange={field.onChange}
              placeholder="Work email"
              type="email"
              value={field.value}
            />
          )}
        />
        <ErrorMessage message={errors.email?.message} type="error" />
        <ErrorMessage message={errors.root?.message} type="error" />
        <SubmitButton
          defaultText="Send reset code"
          isLoading={isSubmitting}
          loadingText="Sending..."
        />
      </form>

      <BackToSignIn />
    </AuthLayout>
  );
}
export default ForgotPassword;
