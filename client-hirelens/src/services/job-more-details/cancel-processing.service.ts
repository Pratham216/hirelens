import { apiClient } from "@/api/client/api-client";
import { captureError } from "@/services/analytics";

export const cancelProcessing = async (
  job_id: string,
  options?: { reset?: boolean }
): Promise<boolean> => {
  return await apiClient
    .post(`/onboarding/cancel-processing/${job_id}`, {
      reset: options?.reset,
    })
    .then(
      () => true,
      (error) => {
        captureError(error, { method: "cancelProcessing", job_id });
        return false;
      }
    );
};

export const cancelProcessingGeneric = async (): Promise<{
  success: boolean;
  message?: string;
}> => {
  const response = await apiClient.post("/onboarding/cancel-processing");
  return response.data as { success: boolean; message?: string };
};
