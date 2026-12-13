import { cn } from "@hirelens/client-utils/cn";
import type { ButtonHTMLAttributes, CSSProperties, Ref } from "react";

export interface AvatarButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "aria-label"
  > {
  initials: string;
  accentColor?: string;
  label?: string;
  ref?: Ref<HTMLButtonElement>;
}

export function AvatarButton({
  initials,
  accentColor,
  label = "Open profile menu",
  onClick,
  ref,
  type = "button",
  ...rest
}: AvatarButtonProps) {
  return (
    <button
      aria-label={label}
      className={cn(
        "flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border-none p-0 font-semibold text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2",
        accentColor ? "bg-(--avatar-bg)" : "bg-brand-500"
      )}
      onClick={onClick}
      ref={ref}
      style={
        accentColor
          ? ({ "--avatar-bg": accentColor } as CSSProperties)
          : undefined
      }
      type={type}
      {...rest}
    >
      <span>{initials}</span>
    </button>
  );
}
