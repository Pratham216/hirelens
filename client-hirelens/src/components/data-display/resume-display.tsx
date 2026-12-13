import type React from "react";
import { memo } from "react";
import { useResumeDisplay } from "../../hooks/media/resume-display";
import { ResumeContentRenderer } from "./resume-content-renderer";
import type { ResumePreviewHeight } from "./resume-pdf-preview-height";

export interface ResumeDisplayProps {
  resumeUrl: string;
  height?: ResumePreviewHeight;
}

const ResumeDisplay2Base: React.FC<ResumeDisplayProps> = ({
  resumeUrl,
  height = "580px",
}) => {
  const display = useResumeDisplay(resumeUrl);

  return (
    <div className="w-full rounded-xl border border-border bg-white p-0 pb-4">
      <ResumeContentRenderer
        convertedPdfUrl={display.convertedPdfUrl}
        googleViewerUrl={display.googleViewerUrl}
        height={height}
        iframeDirectRef={display.iframeDirectRef}
        isConverting={display.isConverting}
        onDirectPreviewError={display.handleDirectPreviewError}
        onPdfJsLoadError={display.handlePdfJsLoadError}
        onSwitchToStandardViewer={() =>
          display.setPdfPreviewMode("iframe-direct")
        }
        pdfBlobUrl={display.pdfBlobUrl}
        pdfJsFailed={display.pdfJsFailed}
        pdfPreviewMode={display.pdfPreviewMode}
        previewBlob={display.previewBlob}
        resumeUrl={resumeUrl}
      />
      <div className="mb-2 bg-brand-200 p-1" />
    </div>
  );
};

export const ResumeDisplay2 = memo(ResumeDisplay2Base);
