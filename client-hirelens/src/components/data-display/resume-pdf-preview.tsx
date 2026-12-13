import { cn } from "@hirelens/client-utils/cn";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type React from "react";
import { type RefObject, useRef, useState } from "react";
import { Document, Page } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { useResizeObserver } from "usehooks-ts";
import type { ResumePreviewHeight } from "./resume-pdf-preview-height";
import { RESUME_PREVIEW_HEIGHT_CLASS } from "./resume-pdf-preview-height";

export interface ResumePdfPreviewProps {
  previewBlob?: Blob | null;
  resumeUrl: string;
  onLoadError: () => void;
  height?: ResumePreviewHeight;
}

export const ResumePdfPreview3: React.FC<ResumePdfPreviewProps> = ({
  previewBlob,
  resumeUrl,
  onLoadError,
  height = "580px",
}) => {
  const fileSource = resumeUrl || previewBlob;
  const documentKey =
    resumeUrl || (previewBlob ? `${previewBlob.size}:${previewBlob.type}` : "");
  return (
    <ResumePdfPreviewInner
      documentKey={documentKey}
      fileSource={fileSource}
      height={height}
      key={documentKey}
      onLoadError={onLoadError}
    />
  );
};

interface ResumePdfPreviewInnerProps {
  fileSource: string | Blob | null | undefined;
  documentKey: string;
  onLoadError: () => void;
  height: ResumePreviewHeight;
}

const ResumePdfPreviewInner: React.FC<ResumePdfPreviewInnerProps> = ({
  fileSource,
  documentKey,
  onLoadError,
  height,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [numPages, setNumPages] = useState(0);

  const { width: containerWidth = 0 } = useResizeObserver({
    ref: containerRef as RefObject<HTMLDivElement>,
  });

  const pageWidth = containerWidth > 0 ? containerWidth : undefined;

  const handleLoadSuccess = (pdf: PDFDocumentProxy) => {
    setNumPages(pdf.numPages);
  };

  return (
    <div
      className={cn(
        "w-full overflow-y-auto overflow-x-hidden bg-surface-muted",
        RESUME_PREVIEW_HEIGHT_CLASS[height]
      )}
      ref={containerRef}
    >
      <Document
        externalLinkTarget="_blank"
        file={fileSource}
        key={documentKey}
        loading={
          <div
            className={cn(
              "flex items-center justify-center text-fg-muted text-sm",
              RESUME_PREVIEW_HEIGHT_CLASS[height]
            )}
          >
            Loading resume…
          </div>
        }
        onLoadError={onLoadError}
        onLoadSuccess={handleLoadSuccess}
        onPassword={() => onLoadError()}
        onSourceError={onLoadError}
        suspense={false}
      >
        {pageWidth && numPages > 0
          ? Array.from({ length: numPages }, (_, i) => i + 1).map(
              (pageNumber) => (
                <Page
                  key={`${documentKey}-${pageNumber}`}
                  pageNumber={pageNumber}
                  renderAnnotationLayer
                  renderTextLayer
                  width={pageWidth}
                />
              )
            )
          : null}
      </Document>
    </div>
  );
};
