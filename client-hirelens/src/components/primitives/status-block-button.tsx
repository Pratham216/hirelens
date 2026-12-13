import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const statusBlockButtonVariants = cva(
  "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded px-4 py-2 font-semibold text-sm transition duration-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70",
  {
    variants: {
      tone: {
        success:
          "bg-success-500/10 text-success-600 hover:bg-success-500/25 hover:shadow-lg active:bg-success-500/35 active:shadow-xl",
        brand:
          "bg-brand-500 text-white hover:bg-brand-600 hover:shadow-lg active:bg-brand-700 active:shadow-xl",
        danger:
          "bg-danger-500/10 text-danger-600 hover:bg-danger-500/30 hover:shadow-lg active:bg-danger-500/40 active:shadow-xl",
      },
    },
  }
);

export interface StatusBlockButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">,
    VariantProps<typeof statusBlockButtonVariants> {
  children: ReactNode;
}

export function StatusBlockButton({
  tone,
  onClick,
  disabled,
  type = "button",
  children,
}: StatusBlockButtonProps) {
  return (
    <button
      className={statusBlockButtonVariants({ tone })}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  );
}
