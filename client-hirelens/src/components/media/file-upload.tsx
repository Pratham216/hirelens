import { UploadCloud } from "lucide-react";
import { cn } from "@hirelens/client-utils/cn";
import type React from "react";
import { FileInput } from "@/components/primitives/file-input";
import type { JDAnalysisData } from "@/types/jd-upload";

interface FileUploadProps {
  onFileUpload?: (file: File) => void;
  onFileSelected?: (file: File) => void;

  onAnalysisSuccess?: (data: JDAnalysisData) => void;
  onAnalysisError?: (error: unknown) => void;
  accept?: string;
  label?: string;
  error?: string;
  onLoadingChange?: (loading: boolean) => void;
  centered?: boolean;
  disabled?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileUpload,
  onFileSelected,
  accept = "*/*",
  label = "Upload Job Description",
  error,
  centered = false,
  disabled = false,
}) => {
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) {
      return;
    }
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload?.(file);

      onFileSelected?.(file);
    }
  };

  return (
    <div className="flex w-full flex-col">
      <label
        className={cn(
          "group flex w-full items-center rounded-2xl border-2 border-dashed text-center transition-colors focus-within:ring-4 focus-within:ring-signal-500/20",
          centered
            ? "flex-col justify-center gap-3 px-8 py-14"
            : "mb-4 gap-3 px-4 py-3 text-left",
          error
            ? "border-danger-400 bg-danger-50/40"
            : "border-brand-200 bg-brand-50/50",
          disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer hover:border-brand-400 hover:bg-brand-50"
        )}
        htmlFor="file-upload"
      >
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm transition-transform group-hover:-translate-y-0.5",
            centered ? "h-14 w-14" : "h-10 w-10 rounded-xl"
          )}
        >
          <UploadCloud
            aria-hidden="true"
            className={centered ? "h-7 w-7" : "h-5 w-5"}
          />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-fg text-sm">
            {centered ? label : "Upload a different file"}
          </span>
          <span className="block text-fg-muted text-xs">
            Click to choose a file from your computer
          </span>
        </span>
      </label>
      <FileInput
        accept={accept}
        aria-describedby={error ? "file-upload-error" : undefined}
        aria-invalid={Boolean(error)}
        disabled={disabled}
        id="file-upload"
        onChange={handleFileUpload}
        required={false}
        visuallyHidden="sr-only"
      />
      {!!error && (
        <p
          className="mt-2 w-full text-center text-danger-600 text-sm"
          id="file-upload-error"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
};

export { FileUpload };
