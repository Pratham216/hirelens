import type { PaginationState } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import {
  computeFilterVisibility,
  constructFilters,
  createInitialFilters,
} from "@/services/job-more-details/filter-service";
import type { AllFilters } from "@/types/candidate";
import type { JobDetails } from "@/types/job";

const SEARCH_DEBOUNCE_MS = 400;

const isSearchOnlyChange = (newFilters: Partial<AllFilters>): boolean => {
  const keys = Object.keys(newFilters);
  return keys.length === 1 && keys[0] === "searchTerm";
};

export function useJobDetailsFilterState(
  setPagination?: React.Dispatch<React.SetStateAction<PaginationState>>
) {
  const [filters, setFilters] = useState<AllFilters>(() =>
    createInitialFilters(null)
  );
  const [debouncedSearch, setDebouncedSearch] = useDebounceValue(
    filters.searchTerm.trim(),
    SEARCH_DEBOUNCE_MS
  );
  const [pageSearch, setPageSearch] = useState(debouncedSearch);
  const isSearchPageResetPending = pageSearch !== debouncedSearch;

  useEffect(() => {
    if (!isSearchPageResetPending) {
      return;
    }
    setPageSearch(debouncedSearch);
    setPagination?.((prev) =>
      prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
    );
  }, [isSearchPageResetPending, debouncedSearch, setPagination]);

  const computedFilters = useMemo(
    () =>
      constructFilters({
        jobDetails: null,
        baseFilters: { ...filters, searchTerm: debouncedSearch },
      }),
    [filters, debouncedSearch]
  );

  const syncFilterVisibility = useCallback((jobDetails: JobDetails) => {
    setFilters((prev) => ({
      ...prev,
      filterVisibility: computeFilterVisibility(jobDetails),
    }));
  }, []);

  const applyFilters = useCallback(
    (newFilters: Partial<AllFilters>) => {
      setFilters((prev) => ({ ...prev, ...newFilters }));
      if (!isSearchOnlyChange(newFilters)) {
        setPagination?.((prev) => ({ ...prev, pageIndex: 0 }));
      }
    },
    [setPagination]
  );

  const resetFilters = useCallback(
    (jobDetails: JobDetails) => {
      const initial = createInitialFilters(jobDetails);
      setFilters(initial);
      setDebouncedSearch(initial.searchTerm.trim());
      setDebouncedSearch.flush();
      setPagination?.((prev) => ({ ...prev, pageIndex: 0 }));
    },
    [setPagination, setDebouncedSearch]
  );

  return {
    filters,
    computedFilters,
    isSearchPageResetPending,
    applyFilters,
    resetFilters,
    syncFilterVisibility,
  };
}
