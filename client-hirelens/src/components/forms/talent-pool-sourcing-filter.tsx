import { ChevronDown } from "lucide-react";
import { FilterDropdownCheckboxRow } from "@/components/forms/filter-dropdown-checkbox-row";
import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { MenuShell } from "@/components/primitives/menu-shell";
import type { TalentPoolSourcingOption } from "@/types/talent-pool/talent-pool-candidate.types";

export function TalentPoolSourcingFilter({
  options,
  selected,
  onChange,
}: TalentPoolSourcingFilterProps) {
  const handleSelect = (userId: string) => {
    onChange(
      selected.includes(userId)
        ? selected.filter((id) => id !== userId)
        : [...selected, userId]
    );
  };

  return (
    <MenuShell
      placement={{ align: "end", sideOffset: 5 }}
      trigger={
        <DropdownTriggerButton>
          Sourcing ID
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      {options.length === 0 ? (
        <div className="px-4 py-2 font-sans text-black/50 text-sm">
          Loading...
        </div>
      ) : (
        options.map((option) => (
          <FilterDropdownCheckboxRow
            checked={selected.includes(option.userId)}
            count={option.count}
            key={option.userId}
            label={option.name}
            onSelect={() => handleSelect(option.userId)}
            optionId={option.userId}
          />
        ))
      )}
    </MenuShell>
  );
}

export interface TalentPoolSourcingFilterProps {
  options: TalentPoolSourcingOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
}
