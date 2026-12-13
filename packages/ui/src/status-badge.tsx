import { cn } from "@hirelens/client-utils/cn";
import type { ReactNode } from "react";

export type StatusBadgeTone =
  | "brand"
  | "success"
  | "danger"
  | "warning"
  | "muted"
  | "info";

export const statusBadgeToneClass: Record<StatusBadgeTone, string> = {
  brand: "border-brand-500 bg-brand-500/10 text-brand-500",
  success: "border-success-500 bg-success-500/10 text-success-600",
  danger: "border-danger-500 bg-danger-500/10 text-danger-600",
  warning: "border-warning-300 bg-warning-50 text-warning-600",
  muted: "border-border-strong bg-surface-muted text-fg-muted",
  info: "border-info-500 bg-info-500/10 text-info-600",
};

export interface StatusBadgeProps {
  tone?: StatusBadgeTone;
  children: ReactNode;
  className?: string;
}

export function StatusBadge({
  tone = "muted",
  children,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 font-semibold text-xs",
        statusBadgeToneClass[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
