import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const optionCardButtonVariants = cva(
  "group relative flex w-full cursor-pointer rounded-xl border-2 transition-transform duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed",
  {
    variants: {
      selected: {
        true: "border-brand-500 bg-brand-50/50 shadow-brand-100 shadow-lg",
        false: "border-border bg-white hover:border-brand-200 hover:shadow-md",
      },
      layout: {
        horizontal: "flex-row items-center justify-between",
        vertical: "flex-col items-center justify-center gap-3 text-center",
      },
      size: {
        sm: "px-4 py-3",
        md: "px-6 py-4",
      },
    },
    defaultVariants: {
      selected: false,
      layout: "horizontal",
      size: "md",
    },
  }
);

export interface OptionCardButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof optionCardButtonVariants> {
  children: ReactNode;
}

export function OptionCardButton({
  selected,
  layout,
  size,
  disabled,
  onClick,
  type = "button",
  className,
  children,
}: OptionCardButtonProps) {
  return (
    <button
      className={cn(
        optionCardButtonVariants({ selected, layout, size }),
        className
      )}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  );
}
