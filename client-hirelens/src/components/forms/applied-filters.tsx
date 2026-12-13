import type React from "react";
import type { AllFilters } from "@/types/candidate";
import { getAppliedFilters } from "@/utils/filter/navigation-candidates";
import { AppliedFilterChips } from "./applied-filter-chips";
export const AppliedFilters: React.FC<AppliedFiltersProps> = ({
  filters,
  onRemoveFilter,
  showOnlyFavorites,
  onRemoveFavorite,
  onReset,
}) => {
  const chips = getAppliedFilters(filters).map((filter) => ({
    key: filter.key,
    label: filter.displayText,
    removeLabel: `Remove ${filter.displayText} filter`,
    onRemove: () => {
      if (filter.key === "showOnlyFavorites") {
        onRemoveFavorite?.();
      } else {
        onRemoveFilter(filter.key);
      }
    },
  }));

  if (showOnlyFavorites) {
    chips.push({
      key: "showOnlyFavorites",
      label: "Favourite Candidate",
      removeLabel: "Remove Favourite Candidate filter",
      onRemove: () => {
        onRemoveFavorite?.();
      },
    });
  }

  return <AppliedFilterChips chips={chips} onReset={onReset} />;
};

export interface AppliedFiltersProps {
  filters: AllFilters;
  onRemoveFilter: (filterKey: string) => void;
  showOnlyFavorites?: boolean;
  onRemoveFavorite?: () => void;
  onReset: () => void;
}
