import { apiClient } from "@/api/client/api-client";
import type { ExportCandidatesCsvBody } from "@/types/dashboard";

export async function exportCandidatesCsv(
  jobId: string,
  body: ExportCandidatesCsvBody
): Promise<Blob> {
  const response = await apiClient.post<Blob>(
    `/dashboard/jobs/${jobId}/export`,
    body,
    { responseType: "blob" }
  );
  return response.data;
}
