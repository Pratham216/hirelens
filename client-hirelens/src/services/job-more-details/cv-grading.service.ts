import { apiClient } from "@/api/client/api-client";

export interface GradingTaskSnapshot {
  state?: string;
  progress?: number;
  result?: unknown;
  error?: string | null;
}

export const getGradingTaskSnapshot = async (
  taskId: string,
  signal?: AbortSignal
): Promise<GradingTaskSnapshot | null> => {
  const response = await apiClient.get<{ data: GradingTaskSnapshot | null }>(
    `/onboarding/cv-grading/task/${taskId}`,
    { signal }
  );
  return response.data?.data ?? null;
};

export const startBulkGrading = async (
  jobId: string,
  requestData: Record<string, unknown>,
  stageOfBulkUpload: string,
  sourcedFrom?: string,
  gradingEngine?: "gpt" | "claude"
): Promise<string | null> => {
  const gradingEngineParam =
    gradingEngine === "claude" ? "&gradingEngine=claude" : "";
  const startResponse = await apiClient.post<{
    data: { processId: string };
    message: string;
  }>(
    `/onboarding/cv-grading/async/${jobId}?isBulkUpload=true&stage=${stageOfBulkUpload}${sourcedFrom ? `&sourcedFrom=${encodeURIComponent(sourcedFrom)}` : ""}${gradingEngineParam}&v=async_fix`,
    requestData
  );

  const { processId } = startResponse.data.data ?? {};
  if (!processId) {
    return null;
  }
  return processId;
};
