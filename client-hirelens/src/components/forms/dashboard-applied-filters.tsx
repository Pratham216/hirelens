import type { AppliedFilterChip } from "./applied-filter-chips";
import { AppliedFilterChips } from "./applied-filter-chips";

export function DashboardAppliedFilters({
  searchTerm,
  companyFilter,
  locationFilter,
  stageFilter,
  showOnlyFavorites,
  onRemoveSearch,
  onRemoveCompany,
  onRemoveLocation,
  onRemoveStage,
  onRemoveFavorites,
  onReset,
}: DashboardAppliedFiltersProps) {
  const chips: AppliedFilterChip[] = [];
  if (searchTerm && searchTerm !== "") {
    chips.push({
      key: "search",
      label: "Search",
      removeLabel: "Clear search",
      onRemove: () => {
        onRemoveSearch?.();
      },
    });
  }
  if (showOnlyFavorites) {
    chips.push({
      key: "favorites",
      label: "Favourite Candidate",
      removeLabel: "Remove favourite filter",
      onRemove: onRemoveFavorites,
    });
  }
  if (companyFilter.length > 0) {
    chips.push({
      key: "company",
      label: "Company",
      removeLabel: "Remove company filter",
      onRemove: onRemoveCompany,
    });
  }
  if (locationFilter.length > 0) {
    chips.push({
      key: "location",
      label: "Location",
      removeLabel: "Remove location filter",
      onRemove: onRemoveLocation,
    });
  }
  if (stageFilter && stageFilter.length > 0 && !stageFilter.includes("All")) {
    chips.push({
      key: "stage",
      label: "Hiring Stage",
      removeLabel: "Remove hiring stage filter",
      onRemove: () => {
        onRemoveStage?.();
      },
    });
  }
  return <AppliedFilterChips chips={chips} onReset={onReset} />;
}

export interface DashboardAppliedFiltersProps {
  searchTerm?: string;
  companyFilter: string[];
  locationFilter: string[];
  stageFilter?: string[];
  showOnlyFavorites: boolean;
  onRemoveSearch?: () => void;
  onRemoveCompany: () => void;
  onRemoveLocation: () => void;
  onRemoveStage?: () => void;
  onRemoveFavorites: () => void;
  onReset: () => void;
}
