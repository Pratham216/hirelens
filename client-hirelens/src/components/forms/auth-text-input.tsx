import type React from "react";
import { TextField } from "@/components/primitives/text-field";

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
  id?: string;
  error?: string;
  ariaDescribedBy?: string;
}

const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  placeholder,
  type = "text",
  required = true,
  id,
  error,
  ariaDescribedBy,
}) => {
  const inputId =
    id ??
    `text-input-${(placeholder || "input").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [ariaDescribedBy, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <TextField
        aria-describedby={describedBy}
        aria-invalid={Boolean(error)}
        aria-label={placeholder}
        id={inputId}
        invalid={Boolean(error)}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        type={type}
        value={value}
        variant="muted"
      />
      {!!error && (
        <p
          className="mt-1 font-medium text-danger-600 text-xs"
          id={errorId}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export { TextInput };
