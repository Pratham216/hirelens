import type { ReactNode } from "react";
import { TextField } from "@/components/primitives/text-field";
import type { Range } from "@/types/candidate";
import { isRangeInvalid, sanitizeNumericInput } from "@/utils/validate/range";
export interface MinMaxRangeFilterProps {
  title: string;
  value: Range;
  onChange: (value: Range) => void;
  idPrefix: string;
  tooltip?: ReactNode;
  errorLabel?: string;
}

export const MinMaxRangeFilter = ({
  title,
  value,
  onChange,
  idPrefix,
  tooltip,
  errorLabel,
}: MinMaxRangeFilterProps) => {
  const isInvalid = isRangeInvalid(value);
  const minVal = value?.min ?? "";
  const maxVal = value?.max ?? "";

  return (
    <div className="py-4">
      <h3 className="mb-2.5 flex items-center gap-1 font-semibold text-fg text-sm">
        {title}
        {tooltip}
      </h3>
      <div className="flex gap-2">
        <div className="flex flex-1 flex-col">
          <label
            className="mb-1 text-fg-muted text-xs"
            htmlFor={`${idPrefix}-min`}
          >
            Min
          </label>
          <TextField
            id={`${idPrefix}-min`}
            inputMode="decimal"
            invalid={isInvalid}
            onChange={(e) =>
              onChange({
                min: sanitizeNumericInput(e.target.value),
                max: value?.max ?? "",
              })
            }
            placeholder="Min"
            type="text"
            value={minVal}
            variant="filter"
          />
        </div>
        <div className="flex flex-1 flex-col">
          <label
            className="mb-1 text-fg-muted text-xs"
            htmlFor={`${idPrefix}-max`}
          >
            Max
          </label>
          <TextField
            id={`${idPrefix}-max`}
            inputMode="decimal"
            invalid={isInvalid}
            onChange={(e) =>
              onChange({
                min: value?.min ?? "",
                max: sanitizeNumericInput(e.target.value),
              })
            }
            placeholder="Max"
            type="text"
            value={maxVal}
            variant="filter"
          />
        </div>
      </div>
      {isInvalid ? (
        <p className="mt-1 text-danger-500 text-xs">
          {errorLabel ?? "Minimum cannot exceed maximum"}
        </p>
      ) : null}
    </div>
  );
};
