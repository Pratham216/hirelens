import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

const iconButtonVariants = cva(
  "relative cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      tone: {
        muted: "text-fg-muted hover:bg-surface-muted hover:text-fg",
        danger: "text-danger-600 hover:text-danger-700",
        "danger-tint":
          "bg-danger-500/10 text-danger-600 hover:bg-danger-500/20 hover:text-danger-600",
        success:
          "text-success-600 hover:bg-success-500/10 hover:text-success-700",
        "danger-soft": "text-danger-600 hover:bg-danger-500/10",
        "brand-soft":
          "text-fg-muted hover:bg-brand-500/10 hover:text-brand-600",
        "danger-ghost":
          "text-fg-muted hover:bg-danger-500/10 hover:text-danger-600",
        "brand-tint": "bg-brand-50 text-brand-500 hover:bg-brand-100",
        "brand-solid": "bg-brand-500 text-white shadow-sm hover:bg-brand-600",
        "brand-plain": "text-brand-500 hover:text-brand-600",
        add: "text-fg-muted hover:bg-surface-muted hover:text-brand-500",
        "on-dark": "text-white hover:bg-white/20",
      },
      size: {
        xs: "p-1",
        sm: "p-2",
        lg: "p-3",
      },
      shape: {
        circle: "rounded-full",
        rounded: "rounded-lg",
      },
    },
    defaultVariants: {
      tone: "muted",
      size: "sm",
      shape: "circle",
    },
  }
);

export interface IconButtonProps
  extends Omit<
      ButtonHTMLAttributes<HTMLButtonElement>,
      "className" | "aria-label" | "title"
    >,
    VariantProps<typeof iconButtonVariants> {
  label: string;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
  className?: string;
}

export function IconButton({
  tone,
  size,
  shape,
  label,
  onClick,
  disabled,
  type = "button",
  ref,
  children,
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      aria-label={label}
      className={cn(iconButtonVariants({ tone, size, shape }), className)}
      disabled={disabled}
      onClick={onClick}
      ref={ref}
      title={label}
      type={type}
      {...rest}
    >
      {children}
    </button>
  );
}
