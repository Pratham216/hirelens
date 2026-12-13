import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { queryKeys } from "@/api/query-keys";
import { useIsCandidateFavorite } from "@/hooks/flow/use-favorites";
import { useHiringStageMutation } from "@/hooks/mutation/hiring-stage-mutations";
import { useStageCandidatesQuery } from "@/hooks/query/use-dashboard-queries";

export interface UseDashboardCandidateFiltersOptions {
  initialStageFilter?: string[];
}

function useDashboardCandidateFilters({
  initialStageFilter = ["All"],
}: UseDashboardCandidateFiltersOptions) {
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounceValue(searchTerm, 300);
  const [companyFilter, setCompanyFilter] = useState<string[]>([]);
  const [locationFilter, setLocationFilter] = useState<string[]>([]);
  const [stageFilter, setStageFilter] = useState<string[]>(initialStageFilter);

  const resetPage = useCallback(() => setPage(1), []);

  const handleSetSearchTerm = useCallback(
    (value: string) => {
      resetPage();
      setSearchTerm(value);
    },
    [resetPage]
  );

  const handleToggleFavorites = useCallback(
    (val: boolean | ((prev: boolean) => boolean)) => {
      resetPage();
      setShowOnlyFavorites(val);
    },
    [resetPage]
  );

  const handleSetLimit = useCallback(
    (l: number | ((prev: number) => number)) => {
      resetPage();
      setLimit(l);
    },
    [resetPage]
  );

  const handleSetCompanyFilter = useCallback(
    (f: string[] | ((prev: string[]) => string[])) => {
      resetPage();
      setCompanyFilter(f);
    },
    [resetPage]
  );

  const handleSetLocationFilter = useCallback(
    (f: string[] | ((prev: string[]) => string[])) => {
      resetPage();
      setLocationFilter(f);
    },
    [resetPage]
  );

  const handleSetStageFilter = useCallback(
    (f: string[] | ((prev: string[]) => string[])) => {
      resetPage();
      setStageFilter(f);
    },
    [resetPage]
  );

  const stagesQueryParam = useMemo(() => stageFilter.join(","), [stageFilter]);
  const companiesQueryParam = useMemo(
    () => companyFilter.join(","),
    [companyFilter]
  );
  const locationsQueryParam = useMemo(
    () => locationFilter.join(","),
    [locationFilter]
  );

  return {
    showOnlyFavorites,
    setShowOnlyFavorites: handleToggleFavorites,
    page,
    setPage,
    limit,
    setLimit: handleSetLimit,
    searchTerm,
    setSearchTerm: handleSetSearchTerm,
    debouncedSearch,
    companyFilter,
    setCompanyFilter: handleSetCompanyFilter,
    locationFilter,
    setLocationFilter: handleSetLocationFilter,
    stageFilter,
    setStageFilter: handleSetStageFilter,
    stagesQueryParam,
    companiesQueryParam,
    locationsQueryParam,
  };
}

export interface UseDashboardCandidatesOptions {
  viewType: "shortlisted";
  initialStageFilter?: string[];
}

export function useDashboardCandidates({
  viewType,
  initialStageFilter = ["All"],
}: UseDashboardCandidatesOptions) {
  const queryClient = useQueryClient();
  const isCandidateFavorite = useIsCandidateFavorite();
  const filters = useDashboardCandidateFilters({ initialStageFilter });

  const queryParams = {
    viewType,
    stages: filters.stagesQueryParam,
    page: filters.page,
    limit: filters.limit,
    search: filters.debouncedSearch,
    companies: filters.companiesQueryParam,
    locations: filters.locationsQueryParam,
    favoritesOnly: filters.showOnlyFavorites,
  };

  const { data, isPending, isFetching } = useStageCandidatesQuery(queryParams);

  const candidates = data?.candidates ?? [];
  const total = data?.pagination.totalJobs ?? 0;
  const loading = isPending || (isFetching && !data);
  const hiringStageMutation = useHiringStageMutation({});

  const handleStageChange = async (
    candidateId: string,
    jobId: string,
    newStage: string,
    reasons: string[] = []
  ): Promise<void> => {
    await hiringStageMutation.mutateAsync(
      { jobId, candidateUserId: candidateId, newStage, reasons },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: queryKeys.dashboard.stageCandidates(queryParams),
          });
          queryClient.invalidateQueries({
            queryKey: queryKeys.dashboard.data(),
          });
        },
      }
    );
  };

  const filteredCandidates = useMemo(() => {
    if (!filters.showOnlyFavorites) {
      return candidates;
    }
    return candidates.filter((c) =>
      isCandidateFavorite({ _id: c._id, email: c.email })
    );
  }, [candidates, filters.showOnlyFavorites, isCandidateFavorite]);

  return {
    candidates,
    filteredCandidates,
    total,
    page: filters.page,
    setPage: filters.setPage,
    limit: filters.limit,
    setLimit: filters.setLimit,
    searchTerm: filters.searchTerm,
    setSearchTerm: filters.setSearchTerm,
    loading,
    companyFilter: filters.companyFilter,
    setCompanyFilter: filters.setCompanyFilter,
    locationFilter: filters.locationFilter,
    setLocationFilter: filters.setLocationFilter,
    stageFilter: filters.stageFilter,
    setStageFilter: filters.setStageFilter,
    companyCounts: data?.companyCounts ?? {},
    locationCounts: data?.locationCounts ?? {},
    stageCounts: data?.stageCounts ?? {},
    totalPages: Math.ceil(total / filters.limit) || 1,
    showOnlyFavorites: filters.showOnlyFavorites,
    setShowOnlyFavorites: filters.setShowOnlyFavorites,
    handleStageChange,
  };
}
