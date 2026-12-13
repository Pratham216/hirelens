import type { FC } from "react";
import { type Control, Controller, type FieldErrors } from "react-hook-form";
import type { NewPasswordFormData } from "@/schemas/new-password-new-password-schema";
import { PasswordInput } from "./password-input";

interface PasswordFieldProps {
  control: Control<NewPasswordFormData>;
  errors: FieldErrors<NewPasswordFormData>;
}

const PasswordField: FC<PasswordFieldProps> = ({ control, errors }) => (
  <Controller
    control={control}
    name="password"
    render={({ field }) => (
      <PasswordInput
        error={errors.password?.message}
        onChange={field.onChange}
        placeholder="New Password"
        value={field.value}
      />
    )}
  />
);

export { PasswordField };
