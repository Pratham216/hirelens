import type React from "react";
import { Controller } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { SubmitButton } from "@/components/actions/action-composites";
import { AuthCredentialsFields } from "@/components/forms/auth-credentials-fields";
import { RememberMeCheckbox } from "@/components/forms/remember-me-checkbox";
import { ErrorMessage } from "@/components/forms/error-message";
import { GoogleSignInButton } from "@/components/forms/google-sign-in-button";
import { SessionConflictDialog } from "@/components/forms/session-conflict-dialog";
import { ForgotPasswordLink } from "@/components/navigation/link";
import { AUTH_FEATURES } from "@/constants/auth-features.constants";
import { paths } from "@/routes/route-paths";
import { AuthBanner } from "../../components/content/auth-banner";
import { AuthLayout } from "../../components/content/auth-layout";
import { useSignInForm } from "../../hooks/form/auth-sign-in-form";
import { useAuth } from "../../hooks/session/use-auth-session";
import { useSessionReplacedNotice } from "../../hooks/session/use-session-replaced-notice";

const SignInForm: React.FC = () => {
  const { form, onSubmit, sessionSwitch } = useSignInForm();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  useSessionReplacedNotice();

  return (
    <div className="w-full">
      <div className="mb-8 text-center">
        <h1 className="font-bold text-3xl text-fg tracking-tight">
          Welcome to HireLens
        </h1>
        <p className="mt-2 text-fg-muted text-sm">
          Sign in, or use a new email to create your account.
        </p>
      </div>

      <GoogleSignInButton text="continue_with" />
      <ErrorMessage message={errors.root?.message} type="error" />
      <form
        className="mt-4 flex w-full flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <AuthCredentialsFields control={control} showRememberMe={false} />
        <div className="flex items-center justify-between">
          <Controller
            control={control}
            name="rememberMe"
            render={({ field }) => (
              <RememberMeCheckbox
                checked={Boolean(field.value)}
                onChange={field.onChange}
              />
            )}
          />
          <ForgotPasswordLink />
        </div>
        <SubmitButton
          defaultText="Continue"
          isLoading={isSubmitting}
          loadingText="Please wait..."
        />
        <p className="text-center text-fg-muted text-xs">
          By continuing you accept our{" "}
          <Link className="font-medium text-fg hover:underline" to={paths.terms()}>
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link className="font-medium text-fg hover:underline" to={paths.privacy()}>
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <SessionConflictDialog state={sessionSwitch} />
    </div>
  );
};

const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate replace to={paths.dashboard()} />;
  }
  return (
    <AuthLayout
      banner={
        <AuthBanner
          onLinkClick={() => navigate(paths.signUp())}
          features={AUTH_FEATURES}
          tagline="See the evidence behind every resume. You make the call."
          type="signin"
        />
      }
    >
      <SignInForm />
    </AuthLayout>
  );
};

export default SignIn;
