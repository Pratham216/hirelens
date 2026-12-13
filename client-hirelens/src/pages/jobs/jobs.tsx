import { useCallback } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ErrorState } from "@/components/primitives/ui-kit";
import { USER_ROLES } from "@/constants/user-roles";
import { useJobsPageContext } from "@/hooks/flow/use-jobs-page";
import { useJobsPageFilters } from "@/hooks/list/use-jobs-filters";
import {
  type JobsListData,
  useJobsInfiniteListQuery,
  useJobsListQuery,
} from "@/hooks/query/use-jobs-queries";
import { useAuth } from "@/hooks/session/use-auth-session";
import { GuardLoading } from "@/routes/guards/guard-loading";
import { paths } from "@/routes/route-paths";
import { notify } from "@/services/notify";
import type { UserData } from "@/types/user";
import { navigateWithoutDeferredTransition } from "@/utils/nav/navigate";
import { JobsTableContainer } from "../../components/data-display/jobs-table-container";
import { JobsFilterBar } from "../../components/forms/jobs-filter-bar";
import { JobsFilterToolbar } from "../../components/forms/jobs-filter-toolbar";

function Jobs() {
  const { userQuery, agencyRedirectTo, signInPath } = useJobsPageContext();

  if (agencyRedirectTo) {
    return <Navigate replace to={agencyRedirectTo} />;
  }

  if (userQuery.isPending) {
    return (
      <div>
        <div className="mt-20 mr-4 ml-36">
          <GuardLoading label="Loading jobs…" />
        </div>
      </div>
    );
  }
  if (userQuery.isError || !userQuery.data) {
    return (
      <div>
        <div className="mt-20 mr-4 ml-36 p-4">
          <ErrorState
            error="We could not load your jobs. Please try again."
            onRetry={() => window.location.reload()}
            title="Could not load jobs"
          />
        </div>
      </div>
    );
  }

  return <JobsContent signInPath={signInPath} user={userQuery.data} />;
}

function JobsContent({
  user,
  signInPath,
}: {
  user: UserData;
  signInPath: string;
}) {
  const isClient = user.role === USER_ROLES.CLIENT;
  const {
    filterParams,
    searchTerm,
    setSearchTerm,
    jobTypeFilter,
    setJobTypeFilter,
    locationFilter,
    setLocationFilter,
    page,
    setPage,
    pageSize,
    setPageSize,
    handleRemoveFilter,
    resetFilters,
  } = useJobsPageFilters({
    isClient,
  });

  const jobsListQuery = useJobsListQuery({
    userName: user.name,
    organization: user.organization,
    enabled: !isClient,
    page,
    pageSize,
    filters: filterParams,
  });
  const jobsInfiniteQuery = useJobsInfiniteListQuery({
    userName: user.name,
    organization: user.organization,
    enabled: isClient,
    pageSize,
    filters: filterParams,
  });
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = jobsInfiniteQuery;

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const infinitePages = jobsInfiniteQuery.data?.pages ?? [];
  const clientJobsData: JobsListData | undefined =
    infinitePages.length > 0
      ? {
          jobs: infinitePages.flatMap((infinitePage) => infinitePage.jobs),
          total: infinitePages[0].total,
          pageCount: infinitePages[0].pageCount,
          locations: infinitePages[0].locations,
          companies: infinitePages[0].companies,
          jobTypeCounts: infinitePages[0].jobTypeCounts,
          locationCounts: infinitePages[0].locationCounts,
          companyCounts: infinitePages[0].companyCounts,
        }
      : undefined;

  const jobsData = isClient ? clientJobsData : jobsListQuery.data;
  const jobsPending = isClient
    ? jobsInfiniteQuery.isPending
    : jobsListQuery.isPending;
  const jobsError = isClient
    ? jobsInfiniteQuery.isError
    : jobsListQuery.isError;
  const { isAuthenticated } = useAuth();
  const jobsAuthRedirectTo = isAuthenticated ? null : signInPath;

  const navigate = useNavigate();
  const { agencySlug, companySlug } = useParams<{
    agencySlug?: string;
    companySlug?: string;
  }>();

  if (jobsAuthRedirectTo) {
    return <Navigate to={jobsAuthRedirectTo} />;
  }

  if (jobsPending) {
    return (
      <div>
        <div className="mt-20 mr-4 ml-36">
          <GuardLoading label="Loading jobs…" />
        </div>
      </div>
    );
  }
  if (jobsError || !jobsData) {
    return (
      <div>
        <div className="mt-20 mr-4 ml-36 p-4">
          <ErrorState
            error="We could not load your jobs. Please try again."
            onRetry={() => window.location.reload()}
            title="Could not load jobs"
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mt-15 mr-4 ml-32 min-h-dashboard p-6">
        <h1 className="font-semibold text-2xl text-fg tracking-tight">
          All Jobs{" "}
          <span className="font-semibold text-fg text-lg">
            ({jobsData.total.toLocaleString()})
          </span>
        </h1>
        <div className="mt-4">
          <JobsFilterToolbar
            jobTypeCounts={jobsData.jobTypeCounts}
            jobTypeFilter={jobTypeFilter}
            locationCounts={jobsData.locationCounts}
            locationFilter={locationFilter}
            locations={jobsData.locations}
            onJobTypeChange={setJobTypeFilter}
            onLocationChange={setLocationFilter}
            onSearchChange={setSearchTerm}
            searchTerm={searchTerm}
          />
        </div>
        <JobsFilterBar
          filters={filterParams}
          onRemoveFilter={handleRemoveFilter}
          onReset={() => {
            resetFilters();
            notify.success("Filters reset successfully!", { id: "default" });
          }}
        />
        <JobsTableContainer
          agencySlug={agencySlug}
          companySlug={companySlug}
          infiniteState={
            isClient
              ? {
                  hasNextPage: hasNextPage ?? false,
                  isFetchingNextPage,
                  onLoadMore: handleLoadMore,
                }
              : undefined
          }
          jobs={jobsData.jobs}
          onOpenJob={(path) => {
            navigate(path);
          }}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onPostJob={() => {
            navigate(paths.postJob());
          }}
          onRowClickJob={(path) => {
            navigateWithoutDeferredTransition(navigate, path);
          }}
          page={page}
          pageCount={jobsData.pageCount}
          pageSize={pageSize}
          total={jobsData.total}
        />
      </div>
    </div>
  );
}

export default Jobs;
