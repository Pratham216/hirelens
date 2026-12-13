import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, RefreshCw } from "lucide-react";

const errorStateVariants = cva(
  "flex flex-col items-center justify-center rounded-lg border border-danger-200 bg-danger-50 p-8",
  {
    variants: {
      variant: {
        default: "",
        bare: "border-0 bg-transparent p-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface ErrorStateProps {
  error: string | null;
  onRetry?: () => void;
  title?: string;
  className?: string;
  variant?: VariantProps<typeof errorStateVariants>["variant"];
}

export function ErrorState({
  error,
  onRetry,
  title = "Error",
  className = "",
  variant = "default",
}: ErrorStateProps) {
  if (!error) {
    return null;
  }

  return (
    <div className={cn(errorStateVariants({ variant }), className)}>
      <AlertCircle className="mb-4 h-12 w-12 text-danger-600" />
      <h3 className="mb-2 font-semibold text-fg text-lg">{title}</h3>
      <p className="mb-4 max-w-md text-center text-fg-muted text-sm">{error}</p>
      {!!onRetry && (
        <button
          className="inline-flex items-center gap-2 rounded-md bg-brand-500 px-4 py-2 font-medium text-sm text-white transition-colors hover:bg-brand-600"
          onClick={onRetry}
          type="button"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      )}
    </div>
  );
}
