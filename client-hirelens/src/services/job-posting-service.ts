import type {
  JobPostingRequest,
  JobPostingResponse,
} from "@hirelens/contracts/rest-onboarding";
import { apiClient } from "@/api/client/api-client";

export const createJobPosting = async (
  data: JobPostingRequest
): Promise<JobPostingResponse> => {
  const response = await apiClient.post<JobPostingResponse>(
    "/onboarding/job-post",
    data
  );

  return response.data;
};

export const updateJobPosting = async (
  jobId: string,
  data: JobPostingRequest
): Promise<JobPostingResponse> => {
  const response = await apiClient.put<JobPostingResponse>(
    `/onboarding/job-post/${jobId}`,
    data
  );

  return response.data;
};
