import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const filterChipButtonVariants = cva(
  "shrink-0 cursor-pointer rounded-full border px-4 py-1.5 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      active: {
        true: "border-brand-500 bg-brand-500 text-white",
        false:
          "border-border-strong bg-white text-fg-muted hover:border-border-strong hover:bg-surface-muted",
      },
    },
    defaultVariants: {
      active: false,
    },
  }
);

export interface FilterChipButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">,
    VariantProps<typeof filterChipButtonVariants> {
  children: ReactNode;
  className?: string;
}

export function FilterChipButton({
  active,
  onClick,
  disabled,
  type = "button",
  children,
  className,
  ...rest
}: FilterChipButtonProps) {
  return (
    <button
      className={cn(filterChipButtonVariants({ active }), className)}
      disabled={disabled}
      onClick={onClick}
      type={type}
      {...rest}
    >
      {children}
    </button>
  );
}
