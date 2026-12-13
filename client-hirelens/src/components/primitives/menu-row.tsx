import { DropdownMenuItem } from "@hirelens/ui/dropdown-menu";
import type { ReactNode } from "react";

export interface MenuRowProps {
  children: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  onSelect?: (event: Event) => void;
  tone?: "default" | "destructive" | "success";
}

export function MenuRow({
  children,
  hint,
  disabled,
  onSelect,
  tone = "default",
}: MenuRowProps) {
  return (
    <DropdownMenuItem
      disabled={disabled}
      onSelect={onSelect}
      variant={tone === "default" ? "default" : tone}
    >
      <span className="flex flex-1 items-center justify-between gap-2">
        <span className="min-w-0 flex-1">{children}</span>
        {hint == null ? null : (
          <span className="text-fg-muted text-xs">{hint}</span>
        )}
      </span>
    </DropdownMenuItem>
  );
}
