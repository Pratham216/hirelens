import { ChevronDown } from "lucide-react";
import type React from "react";
import { SecondaryButton } from "@/components/primitives/secondary-button";

interface RangeUnitTriggerProps {
  value: string;
  placeholder?: string;
  hasError?: boolean;
  onToggle: () => void;
  widthAnchor?: string;
}

export const RangeUnitTrigger: React.FC<RangeUnitTriggerProps> = ({
  value,
  placeholder = "Select",
  onToggle,
  widthAnchor,
}) => (
  <SecondaryButton
    className="h-11 shrink-0 rounded-xl border border-border bg-white px-4 font-normal text-base text-fg shadow-2xs hover:border-brand-400"
    onClick={onToggle}
    type="button"
  >
    <span className="flex shrink-0 items-center justify-center whitespace-nowrap">
      <span className="inline-grid place-items-center">
        <span
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 whitespace-nowrap"
        >
          {widthAnchor || value || placeholder}
        </span>
        <span className="col-start-1 row-start-1 whitespace-nowrap">
          {value.length > 0 ? value : placeholder}
        </span>
      </span>
      <ChevronDown aria-hidden="true" className="ml-2 h-4 w-4 shrink-0" />
    </span>
  </SecondaryButton>
);
