import type React from "react";
import { startTransition } from "react";
import { InlineCheckbox } from "@/components/primitives/inline-checkbox";

export const OptimisticCheckbox = ({
  checked,
  onChange,
  onClick,
}: {
  checked: boolean;
  onChange: (event: unknown) => void;
  onClick: (e: React.MouseEvent) => void;
}) => {
  const handleCheckedChange = (next: boolean) => {
    startTransition(() => {
      onChange({ target: { checked: next } });
    });
  };

  return (
    <span
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.stopPropagation();
        }
      }}
      role="none"
    >
      <InlineCheckbox
        checked={checked}
        label="Select candidate"
        onCheckedChange={handleCheckedChange}
      />
    </span>
  );
};
