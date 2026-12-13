import { fetchExternalBlob } from "@hirelens/client-utils/fetch-external";
import { apiClient } from "@/api/client/api-client";
import { captureError } from "@/services/analytics";

export interface FileViewLink {
  url: string;
  kind: "derived-pdf" | "original";
  conversion: "ready" | "processing" | "failed" | "not-needed";
}

export async function getFileViewLink(fileUrl: string): Promise<FileViewLink> {
  const response = await apiClient.post<{
    message: string;
    data: FileViewLink;
  }>("/files/view-link", { fileUrl });
  return response.data.data;
}

export async function fetchViewPdfBlob(fileUrl: string): Promise<Blob> {
  const link = await getFileViewLink(fileUrl);
  if (!link.url || link.conversion === "failed") {
    throw new Error(
      "Resume could not be downloaded. The file may be private or unavailable."
    );
  }
  try {
    return await fetchExternalBlob(link.url);
  } catch (error) {
    captureError(error, { message: "Failed to fetch PDF blob", fileUrl });
    throw error instanceof Error
      ? error
      : new Error("Failed to fetch PDF blob");
  }
}
