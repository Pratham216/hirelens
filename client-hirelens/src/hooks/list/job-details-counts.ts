import { useMemo } from "react";
import { CANDIDATE_TYPES } from "@/constants/candidate-filter-options.constants";
import {
  buildHiringStageCountsFromFacets,
  buildStageCountsForCurrentView,
} from "@/utils/filter/counts";
import { calculateCandidateTypeCounts } from "@/utils/filter/filter-counts";

import type { JobQueryFacets } from "./job-filters-helpers";

export function useJobDetailsDerivedCounts(
  queryData: JobQueryFacets | undefined,
  selectedStages: string[] = []
) {
  const facets = queryData?.facets;
  const filteredFacets = queryData?.filteredFacets;
  const meta = queryData?.meta;

  const hiringStageCounts = useMemo(() => {
    const source = filteredFacets?.hiringStages || facets?.hiringStages;
    return buildHiringStageCountsFromFacets(source);
  }, [facets, filteredFacets?.hiringStages]);

  const candidateTypeCounts = useMemo(() => {
    const sourceFacets = filteredFacets || facets;
    return calculateCandidateTypeCounts(sourceFacets, meta?.total);
  }, [facets, filteredFacets, meta?.total]);

  const globalCandidateTypeCounts = useMemo(() => {
    return calculateCandidateTypeCounts(facets, 0);
  }, [facets]);

  const overallCandidateCount =
    globalCandidateTypeCounts[CANDIDATE_TYPES.ALL_CANDIDATES] || 0;

  const totalFilteredCount = meta?.total ?? 0;

  const allLocations = useMemo(() => {
    if (!facets?.locations) {
      return [];
    }
    return facets.locations
      .map((item) => item._id)
      .filter((loc): loc is string => !!loc && typeof loc === "string")
      .sort();
  }, [facets]);

  const filtersApplied = useMemo(() => {
    return totalFilteredCount < overallCandidateCount;
  }, [totalFilteredCount, overallCandidateCount]);

  const stageCountsForCurrentView = useMemo(
    () =>
      buildStageCountsForCurrentView(
        totalFilteredCount,
        hiringStageCounts,
        selectedStages
      ),
    [totalFilteredCount, hiringStageCounts, selectedStages]
  );

  return {
    hiringStageCounts,
    candidateTypeCounts,
    overallCandidateCount,
    totalFilteredCount,
    pageCount: meta?.totalPages ?? 0,
    allLocations,
    filtersApplied,
    stageCountsForCurrentView,
  };
}
