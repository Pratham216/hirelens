import { apiClient } from "@/api/client/api-client";

export interface GradingBatchTask {
  state: string;
  progress?: unknown;
  result?: {
    progressMap?: Record<string, { progress: number; done: boolean }>;
  } | null;
  error?: string | null;
}

export const getGradingBatchTask = async (
  processId: string,
  signal?: AbortSignal
): Promise<GradingBatchTask | null> => {
  const response = await apiClient.get<{ data: GradingBatchTask | null }>(
    `/onboarding/cv-grading/task/${processId}`,
    { signal }
  );
  return response.data?.data ?? null;
};

export const gradeImportedCandidatesBatch = async (
  targetJobId: string,
  candidates: Array<{
    applicationId: string;
    cvContent: Record<string, unknown>;
    fileUrl?: string;
  }>,
  signal?: AbortSignal
): Promise<{ processId: string }> => {
  const response = await apiClient.post<{ processId: string }>(
    `/dashboard/jobs/${targetJobId}/grade-imported-batch`,
    { candidates },
    {
      signal,
    }
  );
  return response.data;
};
