import { cn } from "@hirelens/client-utils/cn";
import type { RefObject } from "react";
import { Suspense, useEffect } from "react";
import { pdfjs } from "react-pdf";
import { ErrorBoundary } from "@/components/feedback/error-boundary";
import { SecondaryButton } from "@/components/primitives/secondary-button";

import type { PdfPreviewMode } from "@/utils/parse/resume";
import { ResumePdfPreview3 } from "./resume-pdf-preview";
import type { ResumePreviewHeight } from "./resume-pdf-preview-height";
import { RESUME_PREVIEW_HEIGHT_CLASS } from "./resume-pdf-preview-height";

export interface ResumePdfPreviewRendererProps {
  height: ResumePreviewHeight;

  resumeUrl: string;
  previewBlob: Blob | null;
  convertedPdfUrl: string | null;
  pdfBlobUrl: string | null;
  pdfPreviewMode: PdfPreviewMode;
  pdfJsFailed: boolean;
  iframeDirectRef: RefObject<HTMLIFrameElement | null>;
  onDirectPreviewError: () => void;
  onPdfJsLoadError: () => void;
  onSwitchToStandardViewer: () => void;
}

export function ResumePdfPreviewRenderer({
  height,
  resumeUrl,
  previewBlob,
  convertedPdfUrl,
  pdfBlobUrl,
  pdfPreviewMode,
  pdfJsFailed,
  iframeDirectRef,
  onDirectPreviewError,
  onPdfJsLoadError,
  onSwitchToStandardViewer,
}: ResumePdfPreviewRendererProps) {
  const previewUrl = convertedPdfUrl || pdfBlobUrl || resumeUrl;
  const heightClass = RESUME_PREVIEW_HEIGHT_CLASS[height];

  useEffect(() => {
    const node = iframeDirectRef.current;
    if (!node) {
      return;
    }
    node.addEventListener("error", onDirectPreviewError);
    return () => {
      node.removeEventListener("error", onDirectPreviewError);
    };
  }, [iframeDirectRef, onDirectPreviewError]);

  if (pdfJsFailed) {
    return (
      <div
        className={cn(
          "flex w-full items-center justify-center bg-surface-muted px-4 text-center text-fg-muted text-sm",
          heightClass
        )}
      >
        Unable to preview this resume. Please download it from the report panel.
      </div>
    );
  }

  if (pdfPreviewMode === "pdfjs") {
    return (
      <ErrorBoundary
        fallback={
          <div
            className={cn(
              "flex w-full flex-col items-center justify-center gap-2 bg-surface-muted px-4 text-center text-fg-muted text-sm",
              heightClass
            )}
          >
            <p>Resume preview failed to load.</p>
            <SecondaryButton
              onClick={onSwitchToStandardViewer}
              tone="neutral"
              type="button"
            >
              Switch to Standard Viewer
            </SecondaryButton>
          </div>
        }
        key={previewUrl}
      >
        <Suspense
          fallback={
            <div
              className={cn(
                "flex w-full items-center justify-center bg-surface-muted text-fg-muted text-sm",
                heightClass
              )}
            >
              Loading resume…
            </div>
          }
        >
          <ResumePdfPreview3
            height={height}
            onLoadError={onPdfJsLoadError}
            previewBlob={previewBlob}
            resumeUrl={previewUrl}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const iframeSrc = previewUrl;
  if (!iframeSrc.startsWith("blob:")) {
    return (
      <div
        className={cn(
          "flex w-full items-center justify-center bg-surface-muted px-4 text-center text-fg-muted text-sm",
          heightClass
        )}
      >
        Unable to preview this resume. Please download it from the report panel.
      </div>
    );
  }

  return (
    <iframe
      className={cn("w-full", heightClass)}
      ref={iframeDirectRef}
      src={`${iframeSrc}#toolbar=0&navpanes=0`}
      title="Resume"
    />
  );
}

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();
