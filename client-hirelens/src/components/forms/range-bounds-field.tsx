import { cn } from "@hirelens/client-utils/cn";
import type { ChangeEvent } from "react";
import { useToggle } from "usehooks-ts";
import { MenuItemButton } from "@/components/primitives/menu-item-button";
import { TextField } from "@/components/primitives/text-field";
import {
  formatInrBound,
  formatPlainBound,
  isRangeSchemaMessage,
  resolveImmediateRangeError,
} from "./range-bounds-format";
import { RangeUnitTrigger } from "./range-unit-trigger";

interface RangeBoundConfig {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder: string;
}

export interface RangeBoundsFieldProps {
  min: RangeBoundConfig;
  max: RangeBoundConfig;
  unit: string;
  unitOptions: readonly string[];
  onUnitChange: (value: string) => void;
  unitError?: string;
  format: "inr" | "plain";
  rangeKind?: "salary" | "experience";
}

export function RangeBoundsField({
  min,
  max,
  unit,
  unitOptions,
  onUnitChange,
  unitError,
  format,
  rangeKind,
}: RangeBoundsFieldProps) {
  const [isOpen, toggleIsOpen, setIsOpen] = useToggle(false);

  const formatBound = (rawInput: string): string | null =>
    format === "inr" ? formatInrBound(rawInput) : formatPlainBound(rawInput);

  const handleMinChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = formatBound(e.target.value);
    if (next !== null) {
      min.onChange(next);
    }
  };

  const handleMaxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = formatBound(e.target.value);
    if (next !== null) {
      max.onChange(next);
    }
  };

  const handleUnitSelect = (value: string) => {
    onUnitChange(value);
    setIsOpen(false);
  };

  const widthAnchor = unitOptions.reduce(
    (longest, option) => (option.length > longest.length ? option : longest),
    ""
  );

  const immediateRangeError = resolveImmediateRangeError(
    rangeKind,
    min.value,
    max.value
  );
  const schemaFieldError = [max.error, min.error].find(
    (message) => message && !isRangeSchemaMessage(message)
  );
  const displayError =
    immediateRangeError || schemaFieldError || unitError || undefined;
  const hasRangeError = Boolean(immediateRangeError);

  return (
    <div>
      <div className="flex flex-row flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1 basis-32">
          <TextField
            invalid={Boolean(min.error) || hasRangeError}
            onChange={handleMinChange}
            placeholder={min.placeholder}
            type="text"
            value={min.value}
            variant="pill"
          />
        </div>
        <div className="min-w-0 flex-1 basis-32">
          <TextField
            invalid={Boolean(max.error) || hasRangeError}
            onChange={handleMaxChange}
            placeholder={max.placeholder}
            type="text"
            value={max.value}
            variant="pill"
          />
        </div>
        <div className="relative inline-block shrink-0">
          <RangeUnitTrigger
            hasError={Boolean(unitError)}
            onToggle={toggleIsOpen}
            value={unit}
            widthAnchor={widthAnchor}
          />
          {isOpen ? (
            <div className="absolute top-full right-0 z-50 mt-2 w-full min-w-36 rounded-2xl border border-border bg-white shadow-lg">
              <ul className="py-1">
                {unitOptions.map((option, index) => (
                  <li
                    className={cn(
                      index < unitOptions.length - 1
                        ? "border-border border-b"
                        : undefined
                    )}
                    key={option}
                  >
                    <MenuItemButton
                      className="py-3 text-fg text-lg"
                      density="tight"
                      onClick={() => handleUnitSelect(option)}
                    >
                      {option}
                    </MenuItemButton>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
      {displayError ? (
        <div className="flex w-full justify-start">
          <p className="ml-2 font-medium text-danger-600 text-xs">
            {displayError}
          </p>
        </div>
      ) : null}
    </div>
  );
}
