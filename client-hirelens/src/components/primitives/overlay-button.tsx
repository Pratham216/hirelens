import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

export interface OverlayButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  > {
  label: string;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function OverlayButton({
  label,
  className,
  onClick,
  onFocus,
  onMouseEnter,
  disabled,
  type = "button",
  ref,
  children,
}: OverlayButtonProps) {
  return (
    <button
      aria-label={label}
      className={className}
      disabled={disabled}
      onClick={onClick}
      onFocus={onFocus}
      onMouseEnter={onMouseEnter}
      ref={ref}
      type={type}
    >
      {children}
    </button>
  );
}
