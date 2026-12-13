import { cn } from "@hirelens/client-utils/cn";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export interface AuthPasswordFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  id?: string;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  disabled?: boolean;
}

export function AuthPasswordField({
  value,
  onChange,
  placeholder,
  id,
  error,
  required = true,
  autoComplete = "current-password",
  disabled = false,
}: AuthPasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const inputId =
    id ??
    `auth-password-${placeholder.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const errorId = error ? `${inputId}-error` : undefined;
  return (
    <div>
      <div className="relative flex items-center">
        <input
          aria-describedby={errorId}
          aria-invalid={Boolean(error)}
          aria-label={placeholder}
          autoComplete={autoComplete}
          className={cn(
            "h-11 w-full rounded-xl border border-border bg-white px-4 pr-11 text-fg text-sm shadow-2xs placeholder:text-fg-muted/80 focus:border-signal-500 focus:outline-none focus:ring-4 focus:ring-signal-500/10",
            error &&
              "border-danger-500 focus:border-danger-500 focus:ring-danger-500/15"
          )}
          disabled={disabled}
          id={inputId}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          type={visible ? "text" : "password"}
          value={value}
        />
        <button
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute right-3 cursor-pointer rounded-full border-none bg-transparent p-1 text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={disabled}
          onClick={() => setVisible((prev) => !prev)}
          type="button"
        >
          {visible ? (
            <Eye aria-hidden="true" className="h-4 w-4" />
          ) : (
            <EyeOff aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </div>
      {error ? (
        <p className="mt-1 text-danger-600 text-xs" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
