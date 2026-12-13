import { IconButton } from "@/components/primitives/icon-button";
import type { ToolbarButtonProps } from "./toolbar-shared";

export function ToolbarButton({
  title,
  onClick,
  disabled,
  isActive,
  children,
  type = "button",
}: ToolbarButtonProps) {
  const active = isActive ?? false;
  return (
    <IconButton
      disabled={disabled}
      label={title}
      onClick={onClick}
      tone={active ? "brand-tint" : "muted"}
      type={type}
    >
      {children}
    </IconButton>
  );
}
