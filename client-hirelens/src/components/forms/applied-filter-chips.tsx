import { X } from "lucide-react";
import { IconButton } from "@/components/primitives/icon-button";
import { LinkButton } from "@/components/primitives/link-button";

export interface AppliedFilterChip {
  key: string;
  label: string;
  removeLabel: string;
  onRemove: () => void;
}

export interface AppliedFilterChipsProps {
  chips: AppliedFilterChip[];
  onReset: () => void;
}

export function AppliedFilterChips({
  chips,
  onReset,
}: AppliedFilterChipsProps) {
  if (chips.length === 0) {
    return null;
  }
  return (
    <div className="mb-6 flex flex-wrap items-center text-black text-sm">
      <span className="mr-2 font-semibold text-brand-500">
        Filters Applied:
      </span>
      {chips.map((chip) => (
        <span
          className="my-1 mr-2 flex items-center rounded-md bg-brand-200 px-4 py-1.5 font-medium"
          key={chip.key}
        >
          {chip.label}
          <span className="ml-2 flex items-center">
            <IconButton
              label={chip.removeLabel}
              onClick={chip.onRemove}
              shape="rounded"
              size="xs"
              tone="danger"
            >
              <X className="h-4 w-4" />
            </IconButton>
          </span>
        </span>
      ))}
      <span className="ml-3">
        <LinkButton emphasis="strong" onClick={onReset}>
          Reset
        </LinkButton>
      </span>
    </div>
  );
}
