import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

const secondaryButtonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-6 py-2 font-semibold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      tone: {
        neutral:
          "border border-border-strong bg-white text-fg hover:bg-surface-muted",
        "brand-outline":
          "border border-brand-500 bg-white text-brand-500 hover:border-brand-600 hover:bg-brand-50",
        "brand-solid": "bg-brand-500 text-white hover:bg-brand-700",
        "danger-outline":
          "border border-danger-500 bg-white text-danger-600 hover:bg-danger-500/10",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export interface SecondaryButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof secondaryButtonVariants> {
  fullWidth?: boolean;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function SecondaryButton({
  tone,
  onClick,
  disabled,
  type = "button",
  fullWidth = false,
  ref,
  children,
  className,
  ...rest
}: SecondaryButtonProps) {
  return (
    <button
      className={cn(
        secondaryButtonVariants({ tone }),
        fullWidth && "w-full",
        className
      )}
      disabled={disabled}
      onClick={onClick}
      ref={ref}
      type={type}
      {...rest}
    >
      {children}
    </button>
  );
}
