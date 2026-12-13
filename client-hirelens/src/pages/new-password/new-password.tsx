import { useAppForm } from "@hirelens/client-utils/app-form";
import type React from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { SubmitButton } from "@/components/actions/action-composites";
import { Check, LockKeyhole, Mail } from "lucide-react";
import { BackToSignIn } from "@/components/content/auth-form-header";
import { cn } from "@hirelens/client-utils/cn";
import { AuthBanner } from "@/components/content/auth-banner";
import { AuthLayout } from "@/components/content/auth-layout";
import { ConfirmPasswordField } from "@/components/forms/confirm-password-field";
import { ErrorMessage } from "@/components/forms/error-message";
import { PasswordField } from "@/components/forms/password-field";
import { useDashboardRedirect } from "@/hooks/nav/use-redirects";
import { AUTH_FEATURES } from "@/constants/auth-features.constants";
import { paths } from "@/routes/route-paths";
import { AUTH_FORM_VALIDATION } from "@/schemas/form-validation-defaults";
import type { NewPasswordFormData } from "@/schemas/new-password-new-password-schema";
import { newPasswordSchema } from "@/schemas/new-password-new-password-schema";
import { useNewPasswordSubmit } from "../../hooks/form/auth-password-forms";

const NewPassword: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = (location.state as { email: string })?.email;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    watch,
  } = useAppForm<NewPasswordFormData>(
    newPasswordSchema,
    {
      password: "",
      confirmPassword: "",
    },
    { ...AUTH_FORM_VALIDATION }
  );

  const password = watch("password") ?? "";
  const confirmPassword = watch("confirmPassword") ?? "";
  const { onSubmit } = useNewPasswordSubmit({ email, setError });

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
          type="newpassword"
        />
      }
    >
      <div className="mb-8">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-brand-600/30 shadow-lg">
          <LockKeyhole aria-hidden="true" className="h-7 w-7" />
        </span>
        <p className="mt-6 font-semibold text-brand-600 text-xs uppercase tracking-wider">
          Last step
        </p>
        <h1 className="mt-1 font-bold text-3xl text-fg tracking-tight">
          Set a new password
        </h1>
        <p className="mt-2 text-fg-muted text-sm">
          Choose a password you haven&apos;t used here before.
        </p>
        {email ? (
          <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-sm shadow-2xs">
            <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-600" />
            <span className="truncate font-semibold text-fg">{email}</span>
          </div>
        ) : null}
      </div>

      <form
        className="flex w-full flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <PasswordField control={control} errors={errors} />
        <PasswordStrength password={password} />
        <ConfirmPasswordField control={control} errors={errors} />
        <ul className="space-y-1.5 rounded-xl bg-surface-muted px-4 py-3">
          <Requirement met={password.length >= 8}>At least 8 characters</Requirement>
          <Requirement met={password.length > 0 && password === confirmPassword}>
            Both passwords match
          </Requirement>
        </ul>
        <ErrorMessage message={errors.root?.message} type="error" />
        <SubmitButton
          defaultText="Update password"
          isLoading={isSubmitting}
          loadingText="Updating..."
        />
      </form>
      <BackToSignIn />
    </AuthLayout>
  );
};

const STRENGTH = [
  { label: "Too short", bar: "bg-danger-500", text: "text-danger-600" },
  { label: "Weak", bar: "bg-danger-500", text: "text-danger-600" },
  { label: "Fair", bar: "bg-warning-500", text: "text-warning-600" },
  { label: "Good", bar: "bg-brand-500", text: "text-brand-600" },
  { label: "Strong", bar: "bg-success-500", text: "text-success-600" },
];

/** A rough guide only: the one hard rule is 8+ characters. */
function scorePassword(value: string) {
  if (value.length < 8) {
    return 0;
  }
  let score = 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 14) score += 1;
  return Math.min(score, 4);
}

function PasswordStrength({ password }: { password: string }) {
  if (!password) {
    return null;
  }
  const score = scorePassword(password);
  const level = STRENGTH[score];
  return (
    <div className="-mt-1 flex items-center gap-3">
      <div className="flex flex-1 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span
            className={cn(
              "h-1.5 flex-1 rounded-full bg-border transition-colors duration-300",
              step <= Math.max(score, 1) && level.bar
            )}
            key={step}
          />
        ))}
      </div>
      <span className={cn("w-16 text-right font-medium text-xs", level.text)}>
        {level.label}
      </span>
    </div>
  );
}

function Requirement({
  met,
  children,
}: {
  met: boolean;
  children: React.ReactNode;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-2 text-sm transition-colors",
        met ? "text-success-700" : "text-fg-muted"
      )}
    >
      <span
        className={cn(
          "flex h-4 w-4 items-center justify-center rounded-full transition-colors",
          met ? "bg-success-500 text-white" : "border border-border-strong bg-white"
        )}
      >
        {met ? <Check aria-hidden="true" className="h-3 w-3" strokeWidth={3} /> : null}
      </span>
      {children}
    </li>
  );
}

export default NewPassword;
