import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const stageDecisionButtonVariants = cva(
  "flex-1 cursor-pointer rounded-lg border px-2.5 py-2 font-semibold text-xs transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-70",
  {
    variants: {
      tone: {
        danger:
          "border-danger-500 bg-danger-500/10 text-danger-600 hover:border-danger-500 hover:bg-danger-500/10",
        warning:
          "border-warning-200 bg-warning-50 text-warning-700 hover:border-warning-200 hover:bg-warning-100",
        success:
          "border-success-500 bg-success-500/10 text-success-600 hover:border-success-500 hover:bg-success-500/10",
      },
    },
  }
);

export interface StageDecisionButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">,
    VariantProps<typeof stageDecisionButtonVariants> {
  children: ReactNode;
  className?: string;
}

export function StageDecisionButton({
  tone,
  onClick,
  disabled,
  type = "button",
  children,
  className,
  ...rest
}: StageDecisionButtonProps) {
  return (
    <button
      className={cn(stageDecisionButtonVariants({ tone }), className)}
      disabled={disabled}
      onClick={onClick}
      type={type}
      {...rest}
    >
      {children}
    </button>
  );
}
