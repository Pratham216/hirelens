import { ChevronDown } from "lucide-react";
import type React from "react";
import { FilterDropdownCheckboxRow } from "@/components/forms/filter-dropdown-checkbox-row";
import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { MenuShell } from "@/components/primitives/menu-shell";

export const JobTypeDropdown: React.FC<JobTypeDropdownProps> = ({
  jobTypeFilter,
  onJobTypeChange,
  jobTypeCounts,
}) => {
  const jobTypes = ["Active Jobs", "Inactive Jobs"];

  const handleJobTypeSelect = (type: string) => {
    onJobTypeChange(
      jobTypeFilter.includes(type)
        ? jobTypeFilter.filter((t) => t !== type)
        : [...jobTypeFilter, type]
    );
  };

  return (
    <MenuShell
      placement={{ align: "start", sideOffset: 5 }}
      trigger={
        <DropdownTriggerButton>
          Job Status
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      {jobTypes.map((type) => (
        <FilterDropdownCheckboxRow
          checked={jobTypeFilter.includes(type)}
          count={jobTypeCounts[type.split(" ")[0]] || 0}
          key={type}
          label={type}
          onSelect={() => handleJobTypeSelect(type)}
          optionId={type}
        />
      ))}
    </MenuShell>
  );
};

export interface JobTypeDropdownProps {
  jobTypeFilter: string[];
  onJobTypeChange: (filter: string[]) => void;
  jobTypeCounts: Record<string, number>;
}
