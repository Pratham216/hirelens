import type React from "react";
import type { FilterParams } from "@/utils/filter/navigation-drawer";
import type { AppliedFilterChip } from "./applied-filter-chips";
import { AppliedFilterChips } from "./applied-filter-chips";

export const JobsAppliedFilters: React.FC<JobsAppliedFiltersProps> = ({
  filters,
  onRemoveFilter,
  onReset,
}) => {
  const chips: AppliedFilterChip[] = [];
  if (filters.searchTerm && filters.searchTerm !== "") {
    chips.push({
      key: "searchTerm",
      label: "Search",
      removeLabel: "Clear search",
      onRemove: () => {
        onRemoveFilter("searchTerm");
      },
    });
  }
  for (const [label, filterKey, removeLabel] of [
    ["Company", "companyFilter", "Remove company filter"],
    ["Job Status", "jobTypeFilter", "Remove job type filter"],
    ["Location", "locationFilter", "Remove location filter"],
  ] as const) {
    const values = filters[filterKey];
    if (values && values.length > 0) {
      chips.push({
        key: filterKey,
        label,
        removeLabel,
        onRemove: () => {
          onRemoveFilter(filterKey);
        },
      });
    }
  }
  return <AppliedFilterChips chips={chips} onReset={onReset} />;
};

export interface JobsAppliedFiltersProps {
  filters: FilterParams;
  onRemoveFilter: (filterKey: keyof FilterParams, value?: string) => void;
  onReset: () => void;
}
