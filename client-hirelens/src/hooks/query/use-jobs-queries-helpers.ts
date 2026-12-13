import { fetchJobsByHR } from "@/api/jobs/jobs-api";
import type { MappedJob } from "@/types/job";
import type { FilterParams } from "@/utils/filter/navigation-drawer";
import { adaptJobsToMappedJobs } from "@/utils/map/job-list";

export interface JobsListPageParams {
  userName?: string;
  organization?: string;
  page: number;
  pageSize: number;
  filters: FilterParams;
}

export interface JobsListPageResult {
  jobs: MappedJob[];
  total: number;
  pageCount: number;
  locations: string[];
  companies: string[];
  jobTypeCounts: Record<string, number>;
  locationCounts: Record<string, number>;
  companyCounts: Record<string, number>;
  page: number;
  hasMore: boolean;
}

export async function fetchJobsListPage(
  params: JobsListPageParams
): Promise<JobsListPageResult> {
  const response = await fetchJobsByHR({
    page: params.page,
    limit: params.pageSize,
    excludeDrafts: true,
    search: params.filters.searchTerm || undefined,
    jobType: params.filters.jobTypeFilter,
    location: params.filters.locationFilter,
    company: params.filters.companyFilter,
  });
  return {
    jobs: adaptJobsToMappedJobs(response.data, {
      userName: params.userName as string,
      organization: params.organization,
    }),
    total: response.pagination.totalJobs,
    pageCount: response.pagination.totalPages,
    locations: response.filterOptions.locations,
    companies: response.filterOptions.companies,
    jobTypeCounts: response.counts.jobType,
    locationCounts: response.counts.location,
    companyCounts: response.counts.company,
    page: response.pagination.currentPage,
    hasMore: response.pagination.hasMore,
  };
}
