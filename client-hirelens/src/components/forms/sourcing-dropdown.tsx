import { ChevronDown } from "lucide-react";
import type React from "react";
import { FilterDropdownCheckboxRow } from "@/components/forms/filter-dropdown-checkbox-row";
import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { MenuShell } from "@/components/primitives/menu-shell";
import type { ImportSourcingOption } from "@/types/job-more-details";

export const SourcingDropdown: React.FC<SourcingDropdownProps> = ({
  sourcingOptions,
  sourcingFilter,
  onSourcingChange,
  sourcingCounts,
  isLoading = false,
}) => {
  const handleSelect = (userId: string) => {
    onSourcingChange(
      sourcingFilter.includes(userId)
        ? sourcingFilter.filter((id) => id !== userId)
        : [...sourcingFilter, userId]
    );
  };

  const visibleOptions = sourcingOptions.filter(
    (option) =>
      (sourcingCounts[option.userId] ?? option.jobCount ?? 0) > 0 ||
      sourcingFilter.includes(option.userId)
  );

  if (!isLoading && visibleOptions.length === 0) {
    return null;
  }

  return (
    <MenuShell
      placement={{ align: "start", sideOffset: 5 }}
      trigger={
        <DropdownTriggerButton>
          Sourcing ID
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      {visibleOptions.length === 0 ? (
        <div className="px-4 py-3 text-black/50 text-sm">Loading...</div>
      ) : (
        visibleOptions.map((option) => (
          <FilterDropdownCheckboxRow
            checked={sourcingFilter.includes(option.userId)}
            count={
              (sourcingCounts[option.userId] || 0) > 0
                ? sourcingCounts[option.userId]
                : null
            }
            key={option.userId}
            label={option.name}
            onSelect={() => handleSelect(option.userId)}
            optionId={option.userId}
          />
        ))
      )}
    </MenuShell>
  );
};

export interface SourcingDropdownProps {
  sourcingOptions: ImportSourcingOption[];
  sourcingFilter: string[];
  onSourcingChange: (filter: string[]) => void;
  sourcingCounts: Record<string, number>;
  isLoading?: boolean;
}
