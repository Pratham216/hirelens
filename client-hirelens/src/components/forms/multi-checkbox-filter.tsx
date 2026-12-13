import type { ReactNode } from "react";
import { CheckboxField } from "@/components/primitives/checkbox-field";

export type FilterOption = string | { label: string; value: string };

function optionEntries(option: FilterOption): { label: string; value: string } {
  return typeof option === "string" ? { label: option, value: option } : option;
}

export interface MultiCheckboxFilterProps {
  title: string;
  options: FilterOption[];
  value: string[];
  onChange: (value: string[]) => void;
  columns?: 2 | 3;
  idPrefix: string;
  tooltip?: ReactNode;
}

export const MultiCheckboxFilter = ({
  title,
  options,
  value,
  onChange,
  columns = 3,
  idPrefix,
  tooltip,
}: MultiCheckboxFilterProps) => (
  <div className="py-4">
    <h3 className="mb-2.5 flex items-center gap-1 font-semibold text-fg text-sm">
      {title}
      {tooltip}
    </h3>
    <div
      className={
        columns === 2 ? "grid grid-cols-2 gap-2" : "grid grid-cols-3 gap-2"
      }
    >
      {options.map((option) => {
        const { label, value: optionValue } = optionEntries(option);
        const checkboxId = `${idPrefix}-${optionValue}`;
        return (
          <CheckboxField
            checked={value.includes(optionValue)}
            id={checkboxId}
            key={label}
            label={label}
            onCheckedChange={(next) =>
              onChange(
                next
                  ? [...value, optionValue]
                  : value.filter((item) => item !== optionValue)
              )
            }
          />
        );
      })}
    </div>
  </div>
);
