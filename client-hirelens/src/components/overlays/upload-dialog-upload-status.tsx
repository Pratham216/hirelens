import { Check, X } from "lucide-react";
import type React from "react";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import type { UploadCvResponse } from "@/types/job";
import { PIPELINE_STAGE } from "./upload-dialog-pipeline-stage";

export interface UploadStatusProps {
  file: File;
  uploadCvResponse: UploadCvResponse | null;
  isBulkUploadTriggered: boolean;
  isGrading: boolean;
  pipelineProgress: Record<string, string>;
  onRetry: (file: File) => void;
}

function getSuccessStatusMessage(
  stage: string | undefined,
  isBulkGrading: boolean
): React.ReactNode {
  if (!isBulkGrading) {
    return (
      <span className="inline-flex items-center gap-1 text-success-600">
        <Check className="h-4 w-4" />
        Resume skills analyzed successfully
      </span>
    );
  }
  if (stage === PIPELINE_STAGE.ANALYZING) {
    return <span className="text-brand-500">Analyzing...</span>;
  }
  if (stage === PIPELINE_STAGE.GRADING) {
    return <span className="text-brand-500">Skill-based grading...</span>;
  }
  if (stage === PIPELINE_STAGE.COMPLETED) {
    return (
      <span className="inline-flex items-center gap-1 text-success-600">
        <Check className="h-4 w-4" />
        Skills graded successfully
      </span>
    );
  }
  return <span className="text-brand-500">Skill-based grading...</span>;
}

export function UploadStatus({
  file,
  uploadCvResponse,
  isBulkUploadTriggered,
  isGrading,
  pipelineProgress,
  onRetry,
}: UploadStatusProps) {
  if (!uploadCvResponse) {
    return null;
  }

  if (uploadCvResponse.success) {
    const stage = pipelineProgress[file.name];
    const isBulkGrading = isBulkUploadTriggered && isGrading;
    return getSuccessStatusMessage(stage, isBulkGrading);
  }

  return (
    <div className="flex items-center">
      <span className="inline-flex items-center gap-1 text-danger-600">
        <X className="h-4 w-4" />
        {uploadCvResponse.error}
      </span>
      {!uploadCvResponse.isDuplicate && (
        <SecondaryButton
          onClick={() => onRetry(file)}
          tone="danger-outline"
          type="button"
        >
          Retry
        </SecondaryButton>
      )}
    </div>
  );
}
