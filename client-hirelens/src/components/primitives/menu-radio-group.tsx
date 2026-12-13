import {
  DropdownMenuItemIndicator,
  DropdownMenuRadioGroup,
} from "@hirelens/ui/dropdown-menu";
import { DropdownMenuRadioItem } from "@hirelens/ui/dropdown-menu-sub";
import type { ReactNode } from "react";

interface MenuRadioOption {
  value: string;
  label: ReactNode;
}

export interface MenuRadioGroupProps {
  value: string;
  onValueChange: (value: string) => void;
  options: MenuRadioOption[];
}

export function MenuRadioGroup({
  value,
  onValueChange,
  options,
}: MenuRadioGroupProps) {
  return (
    <DropdownMenuRadioGroup onValueChange={onValueChange} value={value}>
      <div className="flex flex-col gap-1">
        {options.map((option) => (
          <DropdownMenuRadioItem
            key={option.value}
            value={option.value}
            variant="row"
          >
            <div className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-border-strong bg-white">
              <DropdownMenuItemIndicator tone="brand" />
            </div>
            <span className="whitespace-nowrap">{option.label}</span>
          </DropdownMenuRadioItem>
        ))}
      </div>
    </DropdownMenuRadioGroup>
  );
}
