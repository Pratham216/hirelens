import { ChevronDown } from "lucide-react";
import type React from "react";
import { FilterDropdownCheckboxRow } from "@/components/forms/filter-dropdown-checkbox-row";
import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { MenuShell } from "@/components/primitives/menu-shell";

export const LocationDropdown: React.FC<LocationDropdownProps> = ({
  locations,
  locationFilter,
  onLocationChange,
  locationCounts,
}) => {
  const handleLocationSelect = (location: string) => {
    onLocationChange(
      locationFilter.includes(location.toLowerCase())
        ? locationFilter.filter((l) => l !== location.toLowerCase())
        : [...locationFilter, location.toLowerCase()]
    );
  };

  return (
    <MenuShell
      placement={{ align: "start", sideOffset: 5 }}
      trigger={
        <DropdownTriggerButton>
          Location
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      <div className="max-h-60 overflow-y-auto overscroll-contain">
        {locations
          .filter(
            (location) =>
              (locationCounts[location] || 0) > 0 ||
              locationFilter.includes(location.toLowerCase())
          )
          .map((location) => (
            <FilterDropdownCheckboxRow
              checked={locationFilter.includes(location.toLowerCase())}
              count={
                (locationCounts[location] || 0) > 0
                  ? locationCounts[location]
                  : null
              }
              key={location}
              label={location}
              onSelect={() => handleLocationSelect(location)}
              optionId={location}
            />
          ))}
      </div>
    </MenuShell>
  );
};

export interface LocationDropdownProps {
  locations: string[];
  locationFilter: string[];
  onLocationChange: (filter: string[]) => void;
  locationCounts: Record<string, number>;
}
