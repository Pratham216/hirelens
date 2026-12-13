import { apiClient } from "@/api/client/api-client";
import { captureError } from "@/services/analytics";
import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";

interface JobFacetsPayload {
  hiringStageCountsGlobal: Record<string, number>;
  candidateTypeCountsGlobal: Record<string, number>;
  locationFacets: Array<{ _id: string; count: number }>;
  filteredFacets: {
    hiringStages: Array<{ _id: string; count: number }>;
    types: Array<{ _id: string; count: number }>;
  };
}

export interface JobDetailsResult {
  candidates: Candidate[];
  job: JobDetails;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalJobs: number;
    hasMore: boolean;
    limit: number;
  };
}

export interface JobDetailsFilterParams {
  filters?: Record<string, unknown>;
  favoritesOnly?: boolean;
}

export interface JobDetailsPageParams extends JobDetailsFilterParams {
  page?: number;
  limit?: number;
  sort?: { field: string; order: "asc" | "desc" };
}

export const getJobDetails = async (
  job_id: string,
  params: JobDetailsPageParams,
  signal?: AbortSignal
): Promise<JobDetailsResult> => {
  const response = await apiClient.post<JobDetailsResult>(
    `/dashboard/get-job-details/${job_id}`,
    { ...params, includeFacets: false },
    { signal }
  );

  return response.data;
};

export const getJobDetailsFacets = async (
  job_id: string,
  params: JobDetailsFilterParams,
  signal?: AbortSignal
): Promise<JobFacetsPayload> => {
  const response = await apiClient.post<JobFacetsPayload>(
    `/dashboard/get-job-details/${job_id}/facets`,
    params,
    { signal }
  );

  return response.data;
};

export const takeActionOnJob = async (
  job_id: string,
  action: string
): Promise<void> => {
  await apiClient
    .post("/dashboard/takeActionOnJob", {
      job_id,
      action,
    })
    .then(
      () => undefined,
      (err) => {
        captureError(err, { method: "takeActionOnJob", job_id, action });
      }
    );
};

export const updateHiringStage = async (
  job_id: string,
  candidateUserId: string,
  newStage: string,
  rejectReason: string[] = []
): Promise<{ success: boolean; message?: string }> => {
  const response = await apiClient.post("/dashboard/updateHiringStage", {
    jobId: job_id,
    hiringStage: newStage,
    user_id: candidateUserId,
    rejectReason,
  });

  return response.data as { success: boolean; message?: string };
};
