import { DropdownMenuCheckboxItem } from "@hirelens/ui/dropdown-menu";
import type { ReactNode } from "react";

export interface CheckboxMenuItemProps {
  checked: boolean;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function CheckboxMenuItem({
  checked,
  label,
  hint,
  disabled,
  onCheckedChange,
}: CheckboxMenuItemProps) {
  return (
    <DropdownMenuCheckboxItem
      checked={checked}
      disabled={disabled}
      onCheckedChange={(value) => {
        onCheckedChange?.(value === true);
      }}
      onSelect={(e) => {
        e.preventDefault();
      }}
      variant="row"
    >
      <span className="flex flex-1 items-center justify-between gap-2">
        <span>{label}</span>
        {hint == null ? null : (
          <span className="text-fg-muted text-xs">{hint}</span>
        )}
      </span>
    </DropdownMenuCheckboxItem>
  );
}
