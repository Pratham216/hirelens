import { useCallback, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounceValue } from "usehooks-ts";
import type { FilterParams } from "@/utils/filter/navigation-drawer";

const JOBS_TABLE_DEFAULT_PAGE_SIZE = 25;

const JOB_TYPE_URL_FILTERS = [
  "Active Jobs",
  "Closed Jobs",
  "Inactive Jobs",
];

function resolveJobTypeFilter(
  filter: string | null,
  isClient: boolean
): string[] {
  if (filter && (JOB_TYPE_URL_FILTERS as string[]).includes(filter)) {
    return [filter];
  }
  if (isClient && !filter) {
    return ["Active Jobs"];
  }
  return [];
}

export function useJobsPageFilters(options: { isClient: boolean }) {
  const { isClient } = options;
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTermState] = useState("");
  const [debouncedSearchTerm] = useDebounceValue(searchTerm, 300);
  const [jobTypeFilter, setJobTypeFilterState] = useState<string[]>(() =>
    resolveJobTypeFilter(searchParams.get("filter"), isClient)
  );
  const [locationFilter, setLocationFilterState] = useState<string[]>([]);
  const [companyFilter, setCompanyFilterState] = useState<string[]>([]);
  const [page, setPageState] = useState(1);
  const [pageSize, setPageSizeState] = useState(JOBS_TABLE_DEFAULT_PAGE_SIZE);

  const filterParam = searchParams.get("filter");
  const prevFilterKeyRef = useRef(`${filterParam ?? ""}::${isClient}`);
  const filterKey = `${filterParam ?? ""}::${isClient}`;
  if (prevFilterKeyRef.current !== filterKey) {
    prevFilterKeyRef.current = filterKey;
    setJobTypeFilterState(resolveJobTypeFilter(filterParam, isClient));
  }

  const setPage = useCallback((nextPage: number) => {
    setPageState(nextPage);
  }, []);

  const setSearchTerm = useCallback((value: string) => {
    setSearchTermState(value);
    setPageState(1);
  }, []);

  const setJobTypeFilter = useCallback((value: string[]) => {
    setJobTypeFilterState(value);
    setPageState(1);
  }, []);

  const setLocationFilter = useCallback((value: string[]) => {
    setLocationFilterState(value);
    setPageState(1);
  }, []);

  const setCompanyFilter = useCallback((value: string[]) => {
    setCompanyFilterState(value);
    setPageState(1);
  }, []);

  const setPageSize = useCallback((value: number) => {
    setPageSizeState(value);
    setPageState(1);
  }, []);

  const filterParams: FilterParams = {
    searchTerm: debouncedSearchTerm,
    jobTypeFilter,
    locationFilter,
    companyFilter,
  };

  const handleRemoveFilter = (
    filterKey: keyof FilterParams,
    value?: string
  ) => {
    switch (filterKey) {
      case "searchTerm":
        setSearchTerm("");
        break;
      case "jobTypeFilter":
        setJobTypeFilter(value ? jobTypeFilter.filter((v) => v !== value) : []);
        break;
      case "locationFilter":
        setLocationFilter(
          value ? locationFilter.filter((v) => v !== value) : []
        );
        break;
      case "companyFilter":
        setCompanyFilter(value ? companyFilter.filter((v) => v !== value) : []);
        break;
      default:
        break;
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setJobTypeFilter([]);
    setLocationFilter([]);
    setCompanyFilter([]);
  };

  return {
    filterParams,
    searchTerm,
    debouncedSearchTerm,
    setSearchTerm,
    jobTypeFilter,
    setJobTypeFilter,
    locationFilter,
    setLocationFilter,
    companyFilter,
    setCompanyFilter,
    page,
    setPage,
    pageSize,
    setPageSize,
    handleRemoveFilter,
    resetFilters,
  };
}
