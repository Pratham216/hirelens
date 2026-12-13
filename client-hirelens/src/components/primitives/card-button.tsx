import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

export interface CardButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  > {
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function CardButton({
  className,
  onClick,
  disabled,
  type = "button",
  ref,
  children,
  ...rest
}: CardButtonProps) {
  return (
    <button
      className={className}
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
