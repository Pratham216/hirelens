import { cn } from "@hirelens/client-utils/cn";
import type React from "react";

interface PriorityRadioProps {
  name: string;
  value: string;
  onChange: (value: "Very Important" | "Important" | "Good to Have") => void;
  checked: boolean;
}

const ACTIVE_TONE: Record<string, string> = {
  "Very Important": "bg-danger-500 text-white shadow-sm",
  Important: "bg-warning-500 text-white shadow-sm",
  "Good to Have": "bg-info-500 text-white shadow-sm",
};

const PriorityRadio: React.FC<PriorityRadioProps> = ({
  name,
  value,
  onChange,
  checked,
}) => {
  const displayValue = value === "Very Important" ? "Must have" : value === "Good to Have" ? "Good to have" : value;

  return (
    <label
      className={cn(
        "cursor-pointer rounded-md px-2.5 py-1 font-medium text-xs transition-colors focus-within:ring-2 focus-within:ring-signal-500/40",
        checked ? ACTIVE_TONE[value] : "text-fg-muted hover:bg-white hover:text-fg"
      )}
    >
      <input
        checked={checked}
        className="sr-only"
        name={name}
        onChange={() =>
          onChange(value as "Very Important" | "Important" | "Good to Have")
        }
        type="radio"
        value={value}
      />
      {displayValue}
    </label>
  );
};

export { PriorityRadio };
