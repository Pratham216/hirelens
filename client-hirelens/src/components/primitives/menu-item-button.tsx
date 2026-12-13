import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const menuItemButtonVariants = cva(
  "block w-full cursor-pointer text-left text-fg text-sm hover:bg-surface-muted focus:bg-surface-muted focus:outline-none",
  {
    variants: {
      density: {
        comfortable: "px-4 py-2",
        compact: "whitespace-nowrap px-1 py-2",
        tight: "px-3 py-1.5 text-xs",
      },
    },
    defaultVariants: {
      density: "comfortable",
    },
  }
);

export interface MenuItemButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className">,
    VariantProps<typeof menuItemButtonVariants> {
  children: ReactNode;
  className?: string;
}

export function MenuItemButton({
  density,
  onClick,
  onMouseDown,
  type = "button",
  children,
  className,
}: MenuItemButtonProps) {
  return (
    <button
      className={cn(menuItemButtonVariants({ density }), className)}
      onClick={onClick}
      onMouseDown={onMouseDown}
      type={type}
    >
      {children}
    </button>
  );
}
