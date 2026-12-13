import { fetchExternalBlob } from "@hirelens/client-utils/fetch-external";
import {
  fetchViewPdfBlob,
  getFileViewLink,
} from "@/services/file-view.service";
import {
  buildGoogleDocsViewerUrl,
  canUseGoogleDocsViewer,
} from "@/utils/file/google-docs-viewer";

function isWordFile(url: string): boolean {
  const lowerUrl = url.toLowerCase();
  return (
    lowerUrl.endsWith(".docx") ||
    lowerUrl.includes(".docx?") ||
    lowerUrl.endsWith(".doc") ||
    lowerUrl.includes(".doc?")
  );
}

export async function convertDocxToPdf(docxUrl: string): Promise<Blob> {
  const link = await getFileViewLink(docxUrl);
  if (link.kind !== "derived-pdf" || link.conversion !== "ready" || !link.url) {
    throw new Error("Word to PDF conversion is not available for this resume");
  }
  return await fetchExternalBlob(link.url);
}

export async function fetchPdfViaBackend(pdfUrl: string): Promise<Blob> {
  return await fetchViewPdfBlob(pdfUrl);
}

export async function getResumeViewUrl(resumeUrl: string): Promise<string> {
  const link = await getFileViewLink(resumeUrl);
  if (!link.url || link.conversion === "failed") {
    throw new Error(
      "Resume could not be opened. The file may be private or unavailable."
    );
  }

  if (isWordFile(resumeUrl) && link.kind === "original") {
    if (!canUseGoogleDocsViewer(link.url)) {
      throw new Error(
        "This Word resume cannot be previewed from a local/private URL. Download it instead."
      );
    }
    return buildGoogleDocsViewerUrl(link.url, false);
  }

  return link.url;
}

export async function getResumePdfBlob(resumeUrl: string): Promise<Blob> {
  if (isWordFile(resumeUrl)) {
    return await convertDocxToPdf(resumeUrl);
  }
  return await fetchPdfViaBackend(resumeUrl);
}
