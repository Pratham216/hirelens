import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const primaryButtonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      tone: {
        brand: "bg-brand-500 text-white hover:bg-brand-700",
        success: "bg-success-600 text-white hover:bg-success-700",
      },
      size: {
        xs: "rounded-lg px-4 py-1.5 text-xs",
        sm: "rounded-lg px-6 py-2 text-sm",
        md: "rounded-lg px-4 py-4 text-sm",
        lg: "rounded-lg px-6 py-4 text-base",
      },
    },
    defaultVariants: {
      tone: "brand",
      size: "md",
    },
  }
);

export interface PrimaryButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">,
    VariantProps<typeof primaryButtonVariants> {
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  children: ReactNode;
  className?: string;
}

export function PrimaryButton({
  size,
  tone,
  isLoading = false,
  loadingText,
  fullWidth = false,
  disabled,
  type = "button",
  onClick,
  children,
  className,
  ...rest
}: PrimaryButtonProps) {
  return (
    <button
      className={cn(
        primaryButtonVariants({ size, tone }),
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || isLoading}
      onClick={onClick}
      type={type}
      {...rest}
    >
      {isLoading ? (
        <>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}
