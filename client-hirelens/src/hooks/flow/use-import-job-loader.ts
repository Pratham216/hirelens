import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type React from "react";
import { createElement, useCallback, useMemo } from "react";
import { queryKeys } from "@/api/query-keys";
import { ImportJobListContent } from "@/components/overlays/import-dialog-job-list-content-view";
import type { JobsForImportResponse } from "@/types/job-more-details";
import { formatJobCountLabelText } from "@/utils/filter/job-match-jobs";
import { useImportJobFilters } from "./import-job-filters";
import { useImportJobSelection } from "./import-job-selection";

export type FetchJobsForImport = (
  excludeJobId: string,
  sourcingUserIds: string[]
) => Promise<JobsForImportResponse>;

export interface UseImportJobLoaderParams {
  open: boolean;
  phase: "select" | "grading";
  setPhase: React.Dispatch<React.SetStateAction<"select" | "grading">>;
  targetJobId: string;
  fetchJobs: FetchJobsForImport;
}

export function useImportJobLoader({
  open,
  phase,
  setPhase,
  targetJobId,
  fetchJobs,
}: UseImportJobLoaderParams) {
  const jobsQuery = useQuery({
    queryKey: queryKeys.job.importSources(targetJobId),
    queryFn: () => fetchJobs(targetJobId, []),
    enabled: open && phase === "select",
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
    retry: 1,
  });
  const isLoadingJobs = jobsQuery.isFetching;
  const loadedJobs = useMemo(() => {
    if (!open || jobsQuery.error) {
      return [];
    }
    return jobsQuery.data?.jobs ?? [];
  }, [open, jobsQuery.error, jobsQuery.data]);
  const loadedSourcingOptions = useMemo(() => {
    if (!open || jobsQuery.error) {
      return [];
    }
    return jobsQuery.data?.sourcingOptions ?? [];
  }, [open, jobsQuery.error, jobsQuery.data]);

  const {
    search,
    setSearch,
    locationFilter,
    setLocationFilter,
    companyFilter,
    setCompanyFilter,
    sourcingFilter,
    setSourcingFilter,
    sourcingOptions,
    setSourcingOptions,
    locations,
    companies,
    jobs,
    locationCounts,
    companyCounts,
    sourcingCounts,
  } = useImportJobFilters(loadedJobs, loadedSourcingOptions);

  const resetFilters = useCallback(() => {
    setSearch("");
    setLocationFilter((prev) => (prev.length === 0 ? prev : []));
    setCompanyFilter((prev) => (prev.length === 0 ? prev : []));
    setSourcingFilter((prev) => (prev.length === 0 ? prev : []));
    setSourcingOptions((prev) => (prev.length === 0 ? prev : []));
    setPhase("select");
  }, [
    setSearch,
    setLocationFilter,
    setCompanyFilter,
    setSourcingFilter,
    setSourcingOptions,
    setPhase,
  ]);

  const {
    selectedJobIds: prunedSelectedJobIds,
    setSelectedJobIds,
    selectedJobTitle,
    handleJobSelect,
    resetSelection,
  } = useImportJobSelection(jobs, loadedJobs, open);

  const jobCountLabelText = formatJobCountLabelText({
    allJobsLength: loadedJobs.length,
    isLoadingJobs,
    jobsLength: jobs.length,
    search,
    locationFilter,
    companyFilter,
    sourcingFilter,
  });

  const jobListContent = createElement(ImportJobListContent, {
    companyFilter,
    isLoadingJobs,
    jobs,
    locationFilter,
    onJobSelect: handleJobSelect,
    search,
    selectedJobIds: prunedSelectedJobIds,
    sourcingFilter,
  });

  return {
    selectedJobIds: prunedSelectedJobIds,
    setSelectedJobIds,
    selectedJobTitle,
    isLoadingJobs,
    jobCountLabelText,
    jobListContent,
    resetSelection,
    resetFilters,
    search,
    setSearch,
    locationFilter,
    setLocationFilter,
    companyFilter,
    setCompanyFilter,
    sourcingFilter,
    setSourcingFilter,
    locations,
    locationCounts,
    companies,
    companyCounts,
    sourcingOptions,
    sourcingCounts,
  };
}
