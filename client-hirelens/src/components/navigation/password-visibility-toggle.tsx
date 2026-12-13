import type React from "react";
import { IconButton } from "@/components/primitives/icon-button";

interface PasswordVisibilityToggleProps {
  visible: boolean;
  onToggle: () => void;
}

const PasswordVisibilityToggle: React.FC<PasswordVisibilityToggleProps> = ({
  visible,
  onToggle,
}) => (
  <span className="absolute top-1/2 right-2 -translate-y-1/2 text-fg-muted">
    <IconButton
      label={visible ? "Hide password" : "Show password"}
      onClick={onToggle}
      size="xs"
      type="button"
    >
      {visible ? (
        <svg
          aria-hidden="true"
          className="block h-4 w-4 shrink-0"
          fill="none"
          height={16}
          stroke="currentColor"
          viewBox="0 0 24 24"
          width={16}
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>Hide password icon</title>
          <path
            d="M17.94 17.94C16.23 19.28 14.21 20 12 20C5 20 1 12 1 12C1.86 10.19 3.41 8.13 5.48 6.5M9.9 4.24C10.59 4.07 11.29 4 12 4C19 4 23 12 23 12C22.28 13.5 21.25 15.19 19.94 16.7M14.12 14.12C13.5 14.74 12.65 15.08 11.78 15.08C10.91 15.08 10.06 14.74 9.44 14.12C8.82 13.5 8.48 12.65 8.48 11.78C8.48 10.91 8.82 10.06 9.44 9.44"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
          <path
            d="M2 2L22 22"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          className="block h-4 w-4 shrink-0"
          fill="none"
          height={16}
          stroke="currentColor"
          viewBox="0 0 24 24"
          width={16}
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>Show password icon</title>
          <path
            d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
          />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </IconButton>
  </span>
);

export { PasswordVisibilityToggle };
