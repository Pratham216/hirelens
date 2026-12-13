import type { Control, FieldValues, Path } from "react-hook-form";
import { Controller } from "react-hook-form";
import { TextInput } from "@/components/forms/auth-text-input";
import { PasswordInput } from "@/components/forms/password-input";
import { RememberMeCheckbox } from "@/components/forms/remember-me-checkbox";

interface AuthCredentialsFieldsProps<T extends FieldValues> {
  control: Control<T>;
  showRememberMe?: boolean;
  emailName?: Path<T>;
  passwordName?: Path<T>;
  rememberMeName?: Path<T>;
}

export function AuthCredentialsFields<T extends FieldValues>({
  control,
  showRememberMe = true,
  emailName = "email" as Path<T>,
  passwordName = "password" as Path<T>,
  rememberMeName = "rememberMe" as Path<T>,
}: AuthCredentialsFieldsProps<T>) {
  return (
    <>
      <div className="w-full">
        <Controller
          control={control}
          name={emailName}
          render={({ field, fieldState }) => (
            <TextInput
              error={fieldState.error?.message}
              id="signin-email"
              onChange={field.onChange}
              placeholder="Work Email"
              type="email"
              value={(field.value as string) || ""}
            />
          )}
        />
      </div>
      <div className="w-full">
        <Controller
          control={control}
          name={passwordName}
          render={({ field, fieldState }) => (
            <PasswordInput
              error={fieldState.error?.message}
              id="signin-password"
              onChange={field.onChange}
              placeholder="Password"
              value={(field.value as string) || ""}
            />
          )}
        />
      </div>
      {showRememberMe ? (
        <Controller
          control={control}
          name={rememberMeName}
          render={({ field }) => (
            <RememberMeCheckbox
              checked={Boolean(field.value)}
              onChange={field.onChange}
            />
          )}
        />
      ) : null}
    </>
  );
}
