import { apiClient } from "@/api/client/api-client";

/** Permanently deletes a job and its candidates (owner only, checked on the server). */
export async function deleteJob(jobId: string): Promise<void> {
  await apiClient.delete(`/dashboard/jobs/${jobId}`);
}
