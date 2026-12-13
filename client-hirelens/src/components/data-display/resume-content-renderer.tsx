import { cn } from "@hirelens/client-utils/cn";
import type { RefObject } from "react";
import type { PdfPreviewMode } from "@/utils/parse/resume";
import { isDocResumeUrl, isPdfResumeUrl } from "@/utils/parse/resume";
import { renderDocResumeContent } from "./resume-doc-content";
import type { ResumePreviewHeight } from "./resume-pdf-preview-height";
import { RESUME_PREVIEW_HEIGHT_CLASS } from "./resume-pdf-preview-height";
import { ResumePdfPreviewRenderer } from "./resume-pdf-preview-renderer";

const HTTP_URL_REGEX = /^https?:\/\//i;

export interface ResumeContentRendererProps {
  resumeUrl: string;
  height: ResumePreviewHeight;
  isConverting: boolean;
  pdfPreviewMode: PdfPreviewMode;
  pdfJsFailed: boolean;
  previewBlob: Blob | null;
  convertedPdfUrl: string | null;
  googleViewerUrl: string | null;

  pdfBlobUrl: string | null;
  iframeDirectRef: RefObject<HTMLIFrameElement | null>;
  onDirectPreviewError: () => void;
  onPdfJsLoadError: () => void;
  onSwitchToStandardViewer: () => void;
}

export function ResumeContentRenderer({
  resumeUrl,
  height,
  isConverting,
  pdfPreviewMode,
  pdfJsFailed,
  previewBlob,
  convertedPdfUrl,
  googleViewerUrl,
  pdfBlobUrl,
  iframeDirectRef,
  onDirectPreviewError,
  onPdfJsLoadError,
  onSwitchToStandardViewer,
}: ResumeContentRendererProps) {
  const viewUrl = convertedPdfUrl || pdfBlobUrl;
  const heightClass = RESUME_PREVIEW_HEIGHT_CLASS[height];

  if (!resumeUrl) {
    return (
      <div
        className={cn(
          "flex w-full items-center justify-center rounded-lg bg-surface-muted text-fg-muted",
          heightClass
        )}
      >
        <p>Resume not available.</p>
      </div>
    );
  }

  if (isDocResumeUrl(resumeUrl)) {
    return renderDocResumeContent({
      convertedPdfUrl,
      googleViewerUrl,
      height,
      iframeDirectRef,
      isConverting,
      onDirectPreviewError,
      onPdfJsLoadError,
      onSwitchToStandardViewer,
      pdfBlobUrl,
      pdfJsFailed,
      pdfPreviewMode,
      previewBlob,
    });
  }

  if (isPdfResumeUrl(resumeUrl) || HTTP_URL_REGEX.test(resumeUrl)) {
    if (!(previewBlob || viewUrl || pdfJsFailed)) {
      return (
        <div
          className={cn(
            "flex w-full items-center justify-center bg-surface-muted text-fg-muted text-sm",
            heightClass
          )}
        >
          Loading resume…
        </div>
      );
    }

    if (!(previewBlob || viewUrl)) {
      return (
        <div
          className={cn(
            "flex w-full items-center justify-center bg-surface-muted px-4 text-center text-fg-muted text-sm",
            heightClass
          )}
        >
          Unable to preview this resume. Please download it from the report
          panel.
        </div>
      );
    }

    return (
      <div className={cn("w-full bg-surface-muted", heightClass)}>
        <ResumePdfPreviewRenderer
          convertedPdfUrl={convertedPdfUrl}
          height={height}
          iframeDirectRef={iframeDirectRef}
          onDirectPreviewError={onDirectPreviewError}
          onPdfJsLoadError={onPdfJsLoadError}
          onSwitchToStandardViewer={onSwitchToStandardViewer}
          pdfBlobUrl={pdfBlobUrl}
          pdfJsFailed={pdfJsFailed}
          pdfPreviewMode={pdfPreviewMode}
          previewBlob={previewBlob}
          resumeUrl={viewUrl ?? resumeUrl}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex w-full items-center justify-center rounded-lg bg-surface-muted text-fg-muted",
        heightClass
      )}
    >
      <p>Unsupported file type for preview. Please download the resume.</p>
    </div>
  );
}
