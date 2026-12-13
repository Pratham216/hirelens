import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const linkButtonVariants = cva(
  "cursor-pointer bg-transparent p-0 underline hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      emphasis: {
        strong: "font-semibold text-brand-500 hover:underline",
        brand:
          "font-semibold text-brand-500 hover:text-brand-700 hover:underline",
        subtle: "text-brand-500",
        danger: "text-fg-muted no-underline hover:text-danger-500",
      },
      size: {
        sm: "text-xs",
        md: "text-sm",
      },
    },
    defaultVariants: {
      emphasis: "subtle",
      size: "md",
    },
  }
);

export interface LinkButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof linkButtonVariants> {
  children: ReactNode;
}

export function LinkButton({
  emphasis,
  size,
  onClick,
  disabled,
  type = "button",
  children,
  className,
  ...rest
}: LinkButtonProps) {
  return (
    <button
      className={cn(linkButtonVariants({ emphasis, size }), className)}
      disabled={disabled}
      onClick={onClick}
      type={type}
      {...rest}
    >
      {children}
    </button>
  );
}
