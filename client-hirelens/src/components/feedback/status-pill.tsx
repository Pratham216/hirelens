import type React from "react";
import type { StatusPillProps } from "./progress-props";

const PILL_VARIANT_CLASSES = {
  default: "rounded-lg bg-brand-500 px-8 py-2.5 font-medium text-sm text-white",
  prominent:
    "flex items-center gap-2 rounded-lg bg-brand-500 px-8 py-3 font-bold text-sm text-white shadow-brand-200 shadow-md",
} as const;

export const ProgressStatusPill: React.FC<StatusPillProps> = ({
  children,
  showSpinner = false,
  variant = "default",
}) => (
  <div className={PILL_VARIANT_CLASSES[variant]}>
    {showSpinner ? (
      <span className="flex items-center justify-center gap-2">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        {children}
      </span>
    ) : (
      children
    )}
  </div>
);
