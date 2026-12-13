import type React from "react";
import type { UseFormReturn } from "react-hook-form";
import { Controller } from "react-hook-form";
import { TextInput } from "@/components/forms/auth-text-input";
import { PasswordInput } from "@/components/forms/password-input";
import { PrimaryButton } from "@/components/primitives/primary-button";
import type { CronLoginFormData } from "@/schemas/admin-cron-dashboard-cron-login-schema";
import { AuthBanner } from "../content/auth-banner";
import { AuthLayout } from "../content/auth-layout";
import { ErrorMessage } from "./error-message";

export const CronLoginForm: React.FC<CronLoginFormProps> = ({
  form,
  authError,
  onSubmit,
}) => {
  const { control, formState } = form;

  return (
    <AuthLayout
      banner={
        <AuthBanner
          hideAccountLink
          tagline={
            <span className="text-3xl">
              System Admin Console for Cron Jobs &amp; Zoho Integration
            </span>
          }
          type="signin"
        />
      }
    >
      <div className="w-full max-w-xs">
        <div>
          <h1 className="mb-2 ml-3 font-bold text-3xl">System Admin Sign In</h1>
          <p className="ml-3 text-fg-muted text-sm">
            Restricted access for infrastructure admins.
          </p>
        </div>
        <ErrorMessage className="ml-3" message={authError} type="error" />
        <form className="mt-4 flex w-full flex-col gap-2.5" onSubmit={onSubmit}>
          <div className="w-full">
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <TextInput
                  onChange={field.onChange}
                  placeholder="System Admin Email"
                  type="email"
                  value={field.value}
                />
              )}
            />
          </div>
          <div className="w-full pr-3 pl-3">
            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <PasswordInput
                  onChange={field.onChange}
                  placeholder="System Admin Password"
                  value={field.value}
                />
              )}
            />
          </div>
          <PrimaryButton
            disabled={formState.isSubmitting}
            fullWidth
            isLoading={formState.isSubmitting}
            loadingText="Signing In..."
            type="submit"
          >
            Sign In as System Admin
          </PrimaryButton>
        </form>
      </div>
    </AuthLayout>
  );
};

export interface CronLoginFormProps {
  form: UseFormReturn<CronLoginFormData>;
  authError: string | null;
  onSubmit: (event: React.FormEvent) => void;
}
