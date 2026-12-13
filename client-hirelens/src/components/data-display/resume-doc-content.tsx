import { cn } from "@hirelens/client-utils/cn";
import type { RefObject } from "react";
import type { PdfPreviewMode } from "@/utils/parse/resume";
import type { ResumePreviewHeight } from "./resume-pdf-preview-height";
import { RESUME_PREVIEW_HEIGHT_CLASS } from "./resume-pdf-preview-height";
import { ResumePdfPreviewRenderer } from "./resume-pdf-preview-renderer";

export function renderDocResumeContent(options: {
  convertedPdfUrl: string | null;
  googleViewerUrl: string | null;
  height: ResumePreviewHeight;
  iframeDirectRef: RefObject<HTMLIFrameElement | null>;
  isConverting: boolean;
  onDirectPreviewError: () => void;
  onPdfJsLoadError: () => void;
  onSwitchToStandardViewer: () => void;
  pdfBlobUrl: string | null;
  pdfJsFailed: boolean;
  pdfPreviewMode: PdfPreviewMode;
  previewBlob: Blob | null;
}) {
  const {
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
  } = options;
  const heightClass = RESUME_PREVIEW_HEIGHT_CLASS[height];

  if (isConverting) {
    return (
      <div
        className={cn(
          "flex w-full flex-col items-center justify-center bg-surface-muted text-fg-muted text-sm",
          heightClass
        )}
      >
        <div className="mb-2 h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        <span>Preparing document preview…</span>
      </div>
    );
  }

  if (pdfPreviewMode === "pdfjs" && (previewBlob || convertedPdfUrl)) {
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
          resumeUrl={convertedPdfUrl ?? ""}
        />
      </div>
    );
  }

  if (googleViewerUrl) {
    return (
      <iframe
        className={cn("w-full border-0 bg-white", heightClass)}
        src={googleViewerUrl}
        title="Resume preview"
      />
    );
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center gap-2 rounded-lg bg-surface-muted text-fg-muted",
        heightClass
      )}
    >
      <p>Preview unavailable. Please download the resume to view it.</p>
    </div>
  );
}
