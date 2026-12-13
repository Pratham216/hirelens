import type { FC } from "react";
import { type Control, Controller, type FieldErrors } from "react-hook-form";
import type { NewPasswordFormData } from "@/schemas/new-password-new-password-schema";
import { PasswordInput } from "./password-input";

interface ConfirmPasswordFieldProps {
  control: Control<NewPasswordFormData>;
  errors: FieldErrors<NewPasswordFormData>;
}

const ConfirmPasswordField: FC<ConfirmPasswordFieldProps> = ({
  control,
  errors,
}) => (
  <Controller
    control={control}
    name="confirmPassword"
    render={({ field }) => (
      <PasswordInput
        error={errors.confirmPassword?.message}
        onChange={field.onChange}
        placeholder="Confirm Password"
        value={field.value}
      />
    )}
  />
);

export { ConfirmPasswordField };
