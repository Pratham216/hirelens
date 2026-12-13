import type React from "react";
import { AuthPasswordField } from "@/components/primitives/ui-kit";

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  error?: string;
  id?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  value,
  onChange,
  placeholder,
  required = true,
  error,
  id,
}) => (
  <AuthPasswordField
    error={error}
    id={id}
    onChange={onChange}
    placeholder={placeholder}
    required={required}
    value={value}
  />
);

export { PasswordInput };
