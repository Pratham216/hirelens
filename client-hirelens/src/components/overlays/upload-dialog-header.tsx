import { X } from "lucide-react";
import type React from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { MAX_RESUME_UPLOAD_LIMIT } from "@/constants/candidate-filter-options.constants";

export interface UploadDialogHeaderProps {
  uploadedResumesCount: number;
  isUploadingCv: boolean;
  isGrading: boolean;
  onUploadClick: () => void;
  onClose: () => void;
}

export const UploadDialogHeader: React.FC<UploadDialogHeaderProps> = ({
  uploadedResumesCount,
  isUploadingCv,
  isGrading,
  onUploadClick,
  onClose,
}) => (
  <div className="flex items-start justify-between">
    <div>
      <h1 className="mb-2 font-semibold text-2xl tracking-tight">
        Uploaded Resume
      </h1>
      <p className="text-black text-sm">
        Filters may not apply to uploaded resumes
      </p>
    </div>
    <div className="flex items-center gap-4">
      {uploadedResumesCount < MAX_RESUME_UPLOAD_LIMIT && (
        <SecondaryButton
          disabled={isUploadingCv || isGrading}
          onClick={onUploadClick}
          tone="brand-outline"
          type="button"
        >
          Upload Resume ({uploadedResumesCount}/{MAX_RESUME_UPLOAD_LIMIT})
        </SecondaryButton>
      )}
      <IconButton
        label="Close dialog"
        onClick={onClose}
        shape="rounded"
        size="xs"
      >
        <X className="h-5 w-5" />
      </IconButton>
    </div>
  </div>
);
