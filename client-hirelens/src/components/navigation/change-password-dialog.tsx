import { useAppForm } from "@hirelens/client-utils/app-form";
import { FormField } from "@hirelens/client-utils/form-field";
import type React from "react";
import type { Control } from "react-hook-form";
import { useToggle } from "usehooks-ts";
import { PasswordVisibilityToggle } from "@/components/navigation/password-visibility-toggle";
import { ModalShell } from "@/components/primitives/modal-shell";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { TextField } from "@/components/primitives/text-field";
import type { ChangePasswordFormData } from "@/schemas/password.schema";
import { changePasswordFormSchema } from "@/schemas/password.schema";

interface PasswordFieldProps {
  label: string;
  id: keyof ChangePasswordFormData;
  placeholder: string;
  error?: string;
  control: Control<ChangePasswordFormData>;
  visible: boolean;
  onToggle: () => void;
}

const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  id,
  placeholder,
  error,
  control,
  visible,
  onToggle,
}) => (
  <div className="relative mb-4 w-full max-w-xs">
    <label className="mb-2 block font-medium text-fg text-sm" htmlFor={id}>
      {label}
    </label>
    <div className="relative">
      <FormField
        control={control}
        name={id}
        render={({ field }) => (
          <TextField
            aria-invalid={Boolean(error)}
            className="pr-10"
            id={id}
            invalid={Boolean(error)}
            name={field.name}
            onBlur={field.onBlur}
            onChange={field.onChange}
            placeholder={placeholder}
            ref={field.ref}
            type={visible ? "text" : "password"}
            value={field.value}
            variant="default"
          />
        )}
      />
      <PasswordVisibilityToggle onToggle={onToggle} visible={visible} />
    </div>
    {error ? (
      <p className="mt-1 font-medium text-danger-600 text-xs">{error}</p>
    ) : null}
  </div>
);

export interface ChangePasswordDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (passwordData: {
    oldPassword: string;
    password: string;
    cPassword: string;
  }) => void;
}

export const ChangePasswordDialog: React.FC<ChangePasswordDialogProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const [showOldPassword, toggleOldPassword] = useToggle(false);
  const [showNewPassword, toggleNewPassword] = useToggle(false);
  const [showConfirmPassword, toggleConfirmPassword] = useToggle(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useAppForm<ChangePasswordFormData>(changePasswordFormSchema, {
    oldPassword: "",
    password: "",
    cPassword: "",
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <ModalShell
      onOpenChange={(next) => {
        if (!next) {
          handleClose();
        }
      }}
      open={open}
      size="sm"
      title="Change Password"
    >
      <div className="flex flex-col items-center">
        <form
          className="mt-2 flex w-full flex-col items-center"
          noValidate
          onSubmit={handleSubmit((values) => onSubmit(values))}
        >
          <PasswordField
            control={control}
            error={errors.oldPassword?.message}
            id="oldPassword"
            label="Old Password"
            onToggle={toggleOldPassword}
            placeholder="Enter old password"
            visible={showOldPassword}
          />
          <PasswordField
            control={control}
            error={errors.password?.message}
            id="password"
            label="New Password"
            onToggle={toggleNewPassword}
            placeholder="Enter new password"
            visible={showNewPassword}
          />
          <PasswordField
            control={control}
            error={errors.cPassword?.message}
            id="cPassword"
            label="Confirm Password"
            onToggle={toggleConfirmPassword}
            placeholder="Confirm new password"
            visible={showConfirmPassword}
          />
          <div className="mt-4 flex w-full flex-col items-center">
            <PrimaryButton fullWidth size="sm" type="submit">
              Update Password
            </PrimaryButton>
          </div>
        </form>
      </div>
    </ModalShell>
  );
};
