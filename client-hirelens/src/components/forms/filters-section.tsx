import { cn } from "@hirelens/client-utils/cn";
import type { SortingState } from "@tanstack/react-table";
import {
  type Dispatch,
  type FC,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { useDebounceValue } from "usehooks-ts";
import type { AllFilters } from "@/types/candidate";
import { CandidateTypeDropdown } from "./candidate-type-dropdown";
import { HiringStagesDropdown } from "./hiring-stages-dropdown";
import { SearchInput } from "./search-input";


interface FiltersSectionLayout {
  isDrawerOpen?: boolean;
  isClient?: boolean;
}

export const FiltersSection: FC<FiltersSectionProps> = ({
  filters,
  applyFilters,
  hiringStageCounts,
  candidateTypeCounts,
  layout: { isClient = false } = {},
}) => {
  const { searchTerm, locationFilter, selectedStages } = filters;

  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [debouncedSearchTerm] = useDebounceValue(localSearchTerm, 400);
  const lastDebouncedRef = useRef(debouncedSearchTerm);
  const searchTermRef = useRef(searchTerm);
  const applyFiltersRef = useRef(applyFilters);
  searchTermRef.current = searchTerm;
  applyFiltersRef.current = applyFilters;

  useEffect(() => {
    setLocalSearchTerm(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    if (debouncedSearchTerm === lastDebouncedRef.current) {
      return;
    }
    lastDebouncedRef.current = debouncedSearchTerm;
    if (debouncedSearchTerm !== searchTermRef.current) {
      applyFiltersRef.current({ searchTerm: debouncedSearchTerm });
    }
  }, [debouncedSearchTerm]);

  const setSearchTerm = (term: string) => {
    setLocalSearchTerm(term);
  };
  const setLocationFilter = (filter: string[]) => {
    applyFilters({ locationFilter: filter });
  };
  const handleStageSelect = (stage: string) => {
    applyFilters({
      selectedStages: filters.selectedStages.includes(stage)
        ? filters.selectedStages.filter((s: string) => s !== stage)
        : [...filters.selectedStages, stage],
    });
  };

  const [isCandidateTypeOpen, setIsCandidateTypeOpen] = useState(false);
  const [isHiringStagesOpen, setIsHiringStagesOpen] = useState(false);

  return (
    <div
      className={cn(
        "flex flex-row flex-wrap items-center justify-end gap-3"
      )}
    >
      <SearchInput
        onChange={setSearchTerm}
        placeholder="Search by name, email or skill (e.g. React)"
        value={localSearchTerm}
      />

      {!isClient && (
        <CandidateTypeDropdown
          candidateTypeCounts={candidateTypeCounts}
          isOpen={isCandidateTypeOpen}
          locationFilter={locationFilter}
          onOpenChange={setIsCandidateTypeOpen}
          onSelect={setLocationFilter}
        />
      )}

      {!isClient && (
        <HiringStagesDropdown
          hiringStageCounts={hiringStageCounts}
          isOpen={isHiringStagesOpen}
          onOpenChange={setIsHiringStagesOpen}
          onStageSelect={handleStageSelect}
          selectedStages={selectedStages}
        />
      )}
    </div>
  );
};

export interface FiltersSectionProps {
  filters: AllFilters;
  applyFilters: (filters: Partial<AllFilters>) => void;
  hiringStageCounts: Record<string, number>;
  candidateTypeCounts: Record<string, number>;
  sorting: SortingState;
  setSorting: Dispatch<SetStateAction<SortingState>>;
  layout?: FiltersSectionLayout;
}
