import { ExternalLink, X } from "lucide-react";
import type React from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { ModalFrame } from "@/components/primitives/modal-frame";
import type { PreviewResume } from "@/types/candidate";
import { safeOpenProxiedFileInNewTab } from "@/utils/file/proxy";
import { ResumeDisplay2 } from "../data-display/resume-display";

interface ResumePreviewModalProps {
  resume: PreviewResume;
  onClose: () => void;
  onBackdropClick: (e: React.MouseEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export const ResumePreviewModal: React.FC<ResumePreviewModalProps> = ({
  resume,
  onClose,
  onBackdropClick,
  onKeyDown,
}) => {
  return (
    <ModalFrame
      className="max-w-4xl overflow-hidden"
      description={resume.name}
      onEscapeKeyDown={(e) => {
        onKeyDown(e as unknown as React.KeyboardEvent);
      }}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      onPointerDownOutside={(e) => {
        onBackdropClick(e as unknown as React.MouseEvent);
      }}
      open
      tall
      title="Resume Preview"
    >
      <div className="flex w-full flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-border border-b bg-surface-muted px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-fg text-lg">Resume Preview</h3>
              {resume.url && (
                <IconButton
                  label="Open resume in new tab"
                  onClick={() => safeOpenProxiedFileInNewTab(resume.url)}
                  shape="rounded"
                  size="xs"
                >
                  <ExternalLink className="h-5 w-5" />
                </IconButton>
              )}
            </div>
            <p className="mt-0.5 font-medium text-fg-muted text-xs">
              {resume.name}
            </p>
          </div>
          <IconButton
            label="Close preview"
            onClick={onClose}
            shape="rounded"
            size="xs"
            type="button"
          >
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        <div className="overflow-hidden bg-surface-muted p-4">
          <ResumeDisplay2 height="580px" resumeUrl={resume.url} />
        </div>
      </div>
    </ModalFrame>
  );
};
