import { fetchExternalBlob } from "@hirelens/client-utils/fetch-external";
import { getFileViewLink } from "@/services/file-view.service";
import {
  buildGoogleDocsViewerUrl,
  canUseGoogleDocsViewer,
} from "@/utils/file/google-docs-viewer";
import type { PdfPreviewMode } from "@/utils/parse/resume";

export interface DocResumeLoadHandlers {
  isStale: () => boolean;
  registerObjectUrl: (objectUrl: string) => string;
  setPreviewBlob: (blob: Blob | null) => void;
  setConvertedPdfUrl: (url: string | null) => void;
  setGoogleViewerUrl: (url: string | null) => void;
  setPdfPreviewMode: (mode: PdfPreviewMode) => void;
  setIsConverting: (converting: boolean) => void;
}

export async function loadDocResumePreview(
  url: string,
  handlers: DocResumeLoadHandlers
): Promise<void> {
  const {
    isStale,
    registerObjectUrl,
    setPreviewBlob,
    setConvertedPdfUrl,
    setGoogleViewerUrl,
    setPdfPreviewMode,
    setIsConverting,
  } = handlers;

  setIsConverting(true);
  setPdfPreviewMode("pdfjs");
  setGoogleViewerUrl(null);

  try {
    const link = await getFileViewLink(url);
    if (isStale()) {
      return;
    }

    if (
      link.kind === "derived-pdf" &&
      link.conversion === "ready" &&
      link.url
    ) {
      const blob = await fetchExternalBlob(link.url);
      if (isStale()) {
        return;
      }
      setPreviewBlob(blob);
      setConvertedPdfUrl(registerObjectUrl(URL.createObjectURL(blob)));
      return;
    }

    if (link.url && canUseGoogleDocsViewer(link.url)) {
      setGoogleViewerUrl(buildGoogleDocsViewerUrl(link.url, true));
      return;
    }

    setPdfPreviewMode("iframe-direct");
  } catch {
    if (!isStale()) {
      setPdfPreviewMode("iframe-direct");
    }
  } finally {
    if (!isStale()) {
      setIsConverting(false);
    }
  }
}
