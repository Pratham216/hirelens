import type { FilterParams } from "@/utils/filter/navigation-drawer";
import { JobsAppliedFilters } from "./jobs-applied-filters";

export function JobsFilterBar({
  filters,
  onRemoveFilter,
  onReset,
}: JobsFilterBarProps) {
  return (
    <JobsAppliedFilters
      filters={filters}
      onRemoveFilter={onRemoveFilter}
      onReset={onReset}
    />
  );
}

export interface JobsFilterBarProps {
  filters: FilterParams;
  onRemoveFilter: (filterKey: keyof FilterParams, value?: string) => void;
  onReset: () => void;
}
