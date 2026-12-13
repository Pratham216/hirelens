import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { JobMoreDetailsContent } from "@/components/data-display/job-more-details-content";
import { ErrorState, Loader } from "@/components/primitives/ui-kit";
import { USER_ROLES } from "@/constants/user-roles";
import { useUserData } from "@/hooks/query/use-user";
import { fetchJobsForImport } from "@/services/job-more-details/candidate-import.service";
import {
  computeFilterVisibility,
} from "@/services/job-more-details/filter-service";
import { markCandidateOpenedInJobCache } from "@/utils/storage/mark-candidate-opened-cache.util";
import {
  useResetSelectionOnJobChange,
  useSelectedCandidateId,
} from "../../hooks/flow/candidate-selection";
import { useJobDetailsPagination } from "../../hooks/flow/job-details-helpers";
import { useJobDetailsFilterState } from "../../hooks/list/use-job-filters";
import { useHiringStageMutation } from "../../hooks/mutation/hiring-stage-mutations";
import { useJobStatusMutation } from "../../hooks/mutation/job-mutations-helpers";
import { useJobDataQuery } from "../../hooks/query/use-job-queries";

function JobMoreDetails() {
  const userQuery = useUserData();
  const isClient =
    !(userQuery.isPending || userQuery.isError) &&
    userQuery.data.role === USER_ROLES.CLIENT;
  const { job_id: jobId } = useParams<{ job_id: string }>();

  const {
    pagination,
    setPagination,
    effectivePagination,
    sorting,
    setSorting,
  } = useJobDetailsPagination(isClient);

  const {
    filters,
    computedFilters,
    isSearchPageResetPending,
    applyFilters,
    resetFilters,
  } = useJobDetailsFilterState(setPagination);

  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  const queryPagination = useMemo(
    () =>
      isSearchPageResetPending
        ? { ...effectivePagination, pageIndex: 0 }
        : effectivePagination,
    [effectivePagination, isSearchPageResetPending]
  );

  const { jobDataQuery, jobData, refetchJobData } = useJobDataQuery(jobId, {
    pagination: queryPagination,
    filters: computedFilters,
    sorting,
    favoritesOnly: showOnlyFavorites,
  });

  const hiringStageMutation = useHiringStageMutation({
    job_id: jobId,
    refetchJobData,
  });

  const jobStatusMutation = useJobStatusMutation({
    job_id: jobId,
  });

  const queryClient = useQueryClient();
  const markCandidateOpened = useCallback(
    (candidateId: string) => {
      markCandidateOpenedInJobCache(queryClient, jobId, candidateId);
    },
    [jobId, queryClient]
  );

  const { selectedCandidateId, setSelectedCandidateId } =
    useSelectedCandidateId(markCandidateOpened);

  useResetSelectionOnJobChange(jobId, setSelectedCandidateId);

  const jobDetails = jobData?.jobDetails ?? null;
  const filtersForLayout = useMemo(
    () => ({
      ...filters,
      filterVisibility: computeFilterVisibility(jobDetails),
    }),
    [filters, jobDetails]
  );


  if (!jobData && (userQuery.isPending || jobDataQuery.isPending)) {
    return (
      <div>
        <div className="mt-20 mr-4 ml-36">
          <Loader fullPage={false} message="Loading job details..." />
        </div>
      </div>
    );
  }

  if (!jobData) {
    const message =
      jobDataQuery.error instanceof Error
        ? jobDataQuery.error.message
        : "Failed to load job details. Please try again.";
    return (
      <div>
        <div className="mt-20 mr-4 ml-36">
          <ErrorState
            error={message}
            onRetry={() => {
              jobDataQuery.refetch();
            }}
            title="Failed to load job details"
          />
        </div>
      </div>
    );
  }

  return (
    <JobMoreDetailsContent
      applyFilters={applyFilters}
      fetchJobs={fetchJobsForImport}
      filters={filtersForLayout}
      hiringStageMutation={hiringStageMutation}
      isClient={isClient}
      isPlaceholderData={jobDataQuery.isPlaceholderData}
      jobData={jobData}
      jobId={jobId}
      jobStatusMutation={jobStatusMutation}
      pagination={pagination}
      refetchJobData={refetchJobData}
      resetFilters={resetFilters}
      selectedCandidateId={selectedCandidateId}
      setPagination={setPagination}
      setSelectedCandidateId={setSelectedCandidateId}
      setShowOnlyFavorites={setShowOnlyFavorites}
      setSorting={setSorting}
      showOnlyFavorites={showOnlyFavorites}
      sorting={sorting}
    />
  );
}

export default JobMoreDetails;
