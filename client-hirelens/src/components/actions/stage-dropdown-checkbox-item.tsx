import type React from "react";
import { InlineCheckbox } from "@/components/primitives/inline-checkbox";

export interface StageDropdownCheckboxItemProps {
  label: string;
  checked: boolean;
  onSelect: () => void;
  trailing?: React.ReactNode;
}

export const StageDropdownCheckboxItem: React.FC<
  StageDropdownCheckboxItemProps
> = ({ label, checked, onSelect, trailing }) => (
  <div className="flex w-full items-center">
    <InlineCheckbox checked={checked} onCheckedChange={() => onSelect()} />
    <span className="flex flex-1 items-center text-sm">{label}</span>
    {trailing}
  </div>
);
