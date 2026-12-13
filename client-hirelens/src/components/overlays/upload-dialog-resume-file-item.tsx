import { Check, X } from "lucide-react";
import type React from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { ProgressBar } from "@/components/primitives/progress-bar";
import type {
  GradingProgressMap,
  UploadCvResponse,
  UploadProgress,
} from "@/types/job";
import { truncateInMiddle } from "@/utils/format/jd-format";

import { PIPELINE_STAGE } from "./upload-dialog-pipeline-stage";
import { UploadStatus } from "./upload-dialog-upload-status";

interface ProgressSectionProps {
  isGradingProgressVisible: boolean;
  gradingProgress: { progress?: number; done?: boolean } | undefined;
  isUploadProgressVisible: boolean;
  fileProgress: number;
}

function ProgressSection({
  isGradingProgressVisible,
  gradingProgress,
  isUploadProgressVisible,
  fileProgress,
}: ProgressSectionProps) {
  if (isGradingProgressVisible && gradingProgress) {
    const progress = gradingProgress.progress ?? 0;
    return (
      <div className="mt-2">
        <ProgressBar max={100} value={progress} />
        <p className="mt-1 text-fg-muted text-xs">
          {progress < 50
            ? `${progress}% resume analysing`
            : `${progress}% Skill-based grading...`}
        </p>
      </div>
    );
  }

  if (isUploadProgressVisible) {
    return (
      <div className="mt-2">
        <ProgressBar max={100} value={fileProgress} />
        <p className="mt-1 text-fg-muted text-xs">
          {fileProgress}% resume analysing
        </p>
      </div>
    );
  }

  return null;
}

export interface ResumeFileItemProps {
  file: File;
  uploadProgress: UploadProgress;
  uploadCvResponse: UploadCvResponse | null;
  gradingProgressMap: GradingProgressMap;
  isUploadingCv: boolean;
  isBulkUploadTriggered: boolean;
  isGrading: boolean;
  pipelineProgress?: Record<string, string>;
  gradedCount?: number;
  totalForGrading?: number;
  onRemove: (fileName: string) => void;
  onRetry: (file: File) => void;
}

export const ResumeFileItem: React.FC<ResumeFileItemProps> = ({
  file,
  uploadProgress,
  uploadCvResponse,
  gradingProgressMap,
  isUploadingCv,
  isBulkUploadTriggered,
  isGrading,
  pipelineProgress = {},
  onRemove,
  onRetry,
}) => {
  const fileProgress = uploadProgress[file.name] || 0;
  const gradingProgress = gradingProgressMap[file.name];
  const isFailed = uploadCvResponse?.success === false;
  const isGradingProgressVisible = Boolean(
    isBulkUploadTriggered && isGrading && gradingProgress != null && !isFailed
  );
  const isUploadProgressVisible =
    !isGradingProgressVisible &&
    fileProgress > 0 &&
    fileProgress < 100 &&
    !isFailed;

  const isItemSuccess = uploadCvResponse?.success === true;
  const isItemFailed = uploadCvResponse?.success === false;

  const stage = pipelineProgress[file.name];
  const isFullyComplete =
    isItemSuccess &&
    (!isBulkUploadTriggered || stage === PIPELINE_STAGE.COMPLETED);

  const showRemoveButton =
    !isItemSuccess && (isItemFailed || !(isUploadingCv || isGrading));

  return (
    <div className="my-2 flex items-center justify-between rounded-lg border p-4">
      <div className="flex-1">
        <div className="flex items-start justify-between">
          <p className="font-medium" title={file.name}>
            {truncateInMiddle(file.name, 50)}
          </p>
          {showRemoveButton ? (
            <IconButton
              label="Remove resume"
              onClick={() => onRemove(file.name)}
              size="xs"
              tone="danger-tint"
              type="button"
            >
              <X className="h-4 w-4" />
            </IconButton>
          ) : null}
        </div>
        <ProgressSection
          fileProgress={fileProgress}
          gradingProgress={gradingProgress}
          isGradingProgressVisible={isGradingProgressVisible}
          isUploadProgressVisible={isUploadProgressVisible}
        />
        <div className="mt-2 text-sm">
          <UploadStatus
            file={file}
            isBulkUploadTriggered={isBulkUploadTriggered}
            isGrading={isGrading}
            onRetry={onRetry}
            pipelineProgress={pipelineProgress}
            uploadCvResponse={uploadCvResponse}
          />
        </div>
      </div>
      {isFullyComplete && (
        <div className="mt-4 mr-0.5 ml-2 flex items-center justify-center self-start rounded-full bg-brand-500 p-1">
          <Check className="h-5 w-5 text-white" />
        </div>
      )}
    </div>
  );
};
