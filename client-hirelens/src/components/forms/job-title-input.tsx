import type React from "react";
import { CursorPreservingInput } from "./cursor-preserving-input";

interface JobTitleInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  id?: string;
  required?: boolean;
}

const JobTitleInput: React.FC<JobTitleInputProps> = ({
  value: propValue,
  onChange,
  error,
  placeholder = "Job Title: e.g. Software Designer",
  id = "job-title",
  required = true,
}) => {
  return (
    <div>
      <h2 className="mb-2 font-semibold text-fg text-sm">
        Job title <span className="text-danger-600">*</span>
      </h2>
      <CursorPreservingInput
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        aria-label={placeholder}
        id={id}
        invalid={Boolean(error)}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        type="text"
        value={propValue}
        variant="pill"
      />
      {!!error && (
        <p
          className="ml-2 font-medium text-danger-600 text-xs"
          id={`${id}-error`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export { JobTitleInput };
