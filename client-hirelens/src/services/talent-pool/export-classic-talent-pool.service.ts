import { apiClient } from "@/api/client/api-client";

export interface ExportClassicTalentPoolParams {
  search?: string;
  sourcedBy?: string[];
}

export async function exportClassicTalentPool(
  params: ExportClassicTalentPoolParams
): Promise<Blob> {
  const response = await apiClient.get<Blob>("/dashboard/talent-pool/export", {
    params: {
      search: params.search || undefined,
      sourcedBy:
        params.sourcedBy && params.sourcedBy.length > 0
          ? params.sourcedBy.join(",")
          : undefined,
    },
    responseType: "blob",
    timeout: 180_000,
  });
  return response.data;
}
