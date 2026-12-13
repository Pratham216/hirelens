import { useAppForm } from "@hirelens/client-utils/app-form";
import { useOtpTimer } from "@hirelens/client-utils/use-otp-timer";
import { Controller } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { OtpEntry } from "@/components/forms/otp-entry";
import { Mail, MailCheck } from "lucide-react";
import { SubmitButton } from "@/components/actions/action-composites";
import { OTP_LENGTH } from "@/schemas/otp-page-otp-form-schema";
import {
  BackToSignIn,
} from "@/components/content/auth-form-header";
import { INVALID_OTP_MESSAGE } from "@/constants/otp-entry.constants";
import { useOtpGuard } from "@/hooks/nav/use-otp-guard";
import { useDashboardRedirect } from "@/hooks/nav/use-redirects";
import { AUTH_FEATURES } from "@/constants/auth-features.constants";
import { paths } from "@/routes/route-paths";
import { AUTH_FORM_VALIDATION } from "@/schemas/form-validation-defaults";
import {
  type OtpFormData,
  otpFormSchema,
} from "@/schemas/otp-page-otp-form-schema";
import { notify } from "@/services/notify";
import {
  handleOTPSuccess,
  resendOTPApi,
  verifyOTPApi,
} from "@/services/sign-in-auth-api";
import { AuthBanner } from "../../components/content/auth-banner";
import { AuthLayout } from "../../components/content/auth-layout";

function OTPPage() {
  const navigate = useNavigate();
  const { timer, isResend, startTimer } = useOtpTimer();
  const { email, isForgotPassword, isNewAccount, redirectTo } = useOtpGuard();

  const {
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useAppForm<OtpFormData>(
    otpFormSchema,
    { otp: "" },
    {
      ...AUTH_FORM_VALIDATION,
    }
  );

  const otpValue = watch("otp") ?? "";
  const { dashboardRedirectTo } = useDashboardRedirect();

  if (dashboardRedirectTo) {
    return <Navigate to={dashboardRedirectTo} />;
  }

  if (!email || redirectTo) {
    return <Navigate to={redirectTo ?? paths.signIn()} />;
  }

  const onSubmit = async (data: OtpFormData) => {
    const verifyToastId: string | undefined =
      notify.loading("Verifying OTP...");

    await verifyOTPApi({ email, otp: data.otp }, isForgotPassword).then(
      (response) => {
        notify.dismiss(verifyToastId);
        notify.success(response.message);

        if (isForgotPassword) {
          navigate(paths.resetPassword(), { state: { email } });
        } else {
          handleOTPSuccess(response);
          navigate(paths.dashboard());
        }
      },
      () => {
        notify.dismiss(verifyToastId);
        notify.error(INVALID_OTP_MESSAGE);
        setError("root", {
          type: "manual",
          message: INVALID_OTP_MESSAGE,
        });
      }
    );
  };

  const resendOtp = async () => {
    if (isResend) {
      return;
    }

    const resendToastId: string | undefined =
      notify.loading("Resending OTP...");
    await resendOTPApi({ email }, isForgotPassword).then(
      (response) => {
        notify.dismiss(resendToastId);
        notify.success(response.message);
        startTimer();
      },
      () => {
        notify.dismiss(resendToastId);
        notify.error("Error resending OTP. Please try again.");
      }
    );
  };


  return (
    <AuthLayout
      banner={
        <AuthBanner
          features={AUTH_FEATURES}
          onLinkClick={() => navigate(paths.signIn())}
          tagline="Screen resumes against your job requirements, with evidence."
          type="otp"
        />
      }
    >
      <div className="mb-8">
        <span className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-2xl bg-brand-200/60 [animation-duration:2.4s]" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-brand-600/30 shadow-lg">
            <MailCheck aria-hidden="true" className="h-7 w-7" />
          </span>
        </span>
        <h1 className="mt-6 font-bold text-3xl text-fg tracking-tight">
          {isNewAccount ? "Welcome to HireLens" : "Check your email"}
        </h1>
        <p className="mt-2 text-fg-muted text-sm">
          {isNewAccount
            ? `We're creating your account. Just verify your email with the ${OTP_LENGTH}-digit code we sent to`
            : `Enter the ${OTP_LENGTH}-digit code we sent to`}
        </p>
        <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-white py-1 pr-1 pl-3 text-sm shadow-2xs">
          <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-600" />
          <span className="truncate font-semibold text-fg">{email}</span>
          <button
            className="shrink-0 rounded-full px-2.5 py-0.5 font-medium text-brand-600 text-xs hover:bg-brand-50"
            onClick={() => navigate(-1)}
            type="button"
          >
            Change
          </button>
        </div>
      </div>

      <form
        className="flex w-full flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Controller
          control={control}
          name="otp"
          render={({ field }) => (
            <OtpEntry
              disabled={isSubmitting}
              error={errors.otp?.message ?? errors.root?.message}
              onChange={field.onChange}
              onComplete={() => {
                handleSubmit(onSubmit)();
              }}
              size="page"
              resend={{
                waiting: isResend,
                secondsLeft: timer,
                onResend: () => {
                  resendOtp();
                },
              }}
              value={field.value}
            />
          )}
        />
        <SubmitButton
          defaultText={isNewAccount ? "Verify and continue" : "Verify code"}
          disabled={otpValue.length < OTP_LENGTH}
          isLoading={isSubmitting}
          loadingText="Verifying..."
        />
        <p className="text-center text-fg-muted text-xs">
          Can&apos;t find it? Check your spam or promotions folder.
        </p>
      </form>

      <BackToSignIn />
    </AuthLayout>
  );
}

export default OTPPage;
