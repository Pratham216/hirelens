import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode, Ref, SelectHTMLAttributes } from "react";

const selectFieldVariants = cva(
  "focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "w-full rounded-md border border-border-strong bg-white px-2 py-1.5 text-fg text-xs focus:border-signal-500 focus:ring-1 focus:ring-signal-500",
        unit: "h-10.5 w-32 shrink-0 rounded-lg border border-border-strong bg-surface-muted px-4 py-3 text-sm focus:border-signal-500 focus:bg-white focus:ring-2 focus:ring-brand-200",
        minimal:
          "rounded border border-border-strong px-2 py-1 text-sm focus-visible:ring-2 focus-visible:ring-signal-500",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const INVALID_TOKENS = "border-danger-500 focus:border-danger-500 focus:ring-0";

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "className">,
    VariantProps<typeof selectFieldVariants> {
  invalid?: boolean;
  children: ReactNode;
  ref?: Ref<HTMLSelectElement>;
}

export function SelectField({
  variant,
  invalid = false,
  ref,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <select
      className={cn(
        selectFieldVariants({ variant }),
        invalid && INVALID_TOKENS
      )}
      ref={ref}
      {...props}
    >
      {children}
    </select>
  );
}
