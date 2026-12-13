import type React from "react";
import { CheckboxMenuItem } from "@/components/primitives/checkbox-menu-item";

export interface FilterDropdownCheckboxRowProps {
  optionId: string;
  label: string;
  checked: boolean;

  count: number | null;
  onSelect: () => void;
}

export const FilterDropdownCheckboxRow: React.FC<
  FilterDropdownCheckboxRowProps
> = ({ label, checked, count, onSelect }) => {
  return (
    <CheckboxMenuItem
      checked={checked}
      label={count === null ? label : `${label} (${count})`}
      onCheckedChange={() => onSelect()}
    />
  );
};
