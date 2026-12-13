import {
  getJobDetails,
  getJobDetailsFacets,
  type JobDetailsFilterParams,
  type JobDetailsPageParams,
} from "@/services/job-more-details/job-details.service";
import type { JobDetails } from "@/types/job";
import type { JobFacetsResult, JobPageResult } from "@/types/job-more-details";

export const fetchAllJobData = async (
  job_id: string,
  params: JobDetailsPageParams,
  signal?: AbortSignal
): Promise<JobPageResult> => {
  const responseData = await getJobDetails(job_id, params, signal);

  const jobDetails: JobDetails = {
    ...responseData.job,
    viewCount: responseData.job.view_count as number,
  };

  return {
    jobDetails,
    candidates: responseData.candidates,
    meta: {
      total: responseData.pagination.totalJobs,
      page: responseData.pagination.currentPage,
      limit: responseData.pagination.limit,
      totalPages: responseData.pagination.totalPages,
    },
  };
};

export const fetchJobFacets = async (
  job_id: string,
  params: JobDetailsFilterParams,
  signal?: AbortSignal
): Promise<JobFacetsResult> => {
  const responseData = await getJobDetailsFacets(job_id, params, signal);

  return {
    candidateCounts: responseData.hiringStageCountsGlobal,
    recentCandidateCounts: responseData.candidateTypeCountsGlobal,
    facets: {
      hiringStages: Object.entries(responseData.hiringStageCountsGlobal).map(
        ([_id, count]) => ({ _id, count })
      ),
      types: Object.entries(responseData.candidateTypeCountsGlobal).map(
        ([_id, count]) => ({ _id, count })
      ),
      locations: responseData.locationFacets || [],
    },
    filteredFacets: responseData.filteredFacets,
  };
};
