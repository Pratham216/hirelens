import { isAxiosError } from "@hirelens/api-client/axios-helpers";
import type {
  CancelBulkImportResponse,
  BulkImportResponse as ContractBulkImportResponse,
  ImportSourcesResponse,
} from "@hirelens/contracts/rest-dashboard";
import { apiClient } from "@/api/client/api-client";
import { captureError } from "@/services/analytics";
import type { JobsForImportResponse } from "@/types/job-more-details";

export const bulkImportCandidates = async (
  targetJobId: string,
  sourceJobIds: string[]
): Promise<ContractBulkImportResponse> => {
  const response = await apiClient.post<ContractBulkImportResponse>(
    `/dashboard/jobs/${targetJobId}/import-bulk`,
    { sourceJobIds }
  );
  return response.data;
};

export const cancelBulkImport = async (
  targetJobId: string,
  applicationIds: string[]
): Promise<CancelBulkImportResponse> => {
  const response = await apiClient.post<CancelBulkImportResponse>(
    `/dashboard/jobs/${targetJobId}/cancel-import`,
    { applicationIds }
  );
  return response.data;
};

export const fetchJobsForImport = async (
  excludeJobId: string,
  sourcingUserIds: string[] = []
): Promise<JobsForImportResponse> => {
  const params = new URLSearchParams({ excludeJobId });
  for (const userId of sourcingUserIds) {
    params.append("sourcingUserId", userId);
  }
  const response = await apiClient.get<ImportSourcesResponse>(
    `/dashboard/jobs/import-sources?${params.toString()}`
  );
  const data = response.data.data;
  return {
    jobs: (data?.jobs ?? []).map((job) => ({
      _id: job._id,
      job_title: job.job_title ?? "",
      job_code: job.job_code ?? null,
      status: job.status ?? "",
      candidateCount: job.candidateCount,
      job_location: job.job_location ?? null,
      organizationProfileName: job.organizationProfileName ?? null,
      createdAt: typeof job.createdAt === "string" ? job.createdAt : null,
      sourcedBy: job.sourcedBy ?? null,
    })),
    sourcingOptions: (data?.sourcingOptions ?? []).map((option) => ({
      userId: option.userId,
      name: option.name,
      jobCount: option.jobCount,
    })),
  };
};

export const checkDuplicateApplicationService = async (
  jobId: string,
  email: string
): Promise<{ duplicate: boolean; message?: string }> => {
  return await apiClient
    .post("/jobs/check-duplicate-application", { jobId, email })
    .then(
      (response) => ({
        duplicate: response.data.data?.duplicate,
        message: response.data.message,
      }),
      (error) => {
        if (isAxiosError(error) && error.response?.status === 409) {
          return { duplicate: true, message: "Duplicate resume found" };
        }
        captureError(error, {
          method: "checkDuplicateApplicationService",
          jobId,
          email,
        });
        return { duplicate: false };
      }
    );
};

