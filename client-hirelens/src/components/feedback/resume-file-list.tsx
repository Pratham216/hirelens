import type React from "react";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";
import { ResumeFileItem } from "../overlays/upload-dialog-resume-file-item";

interface ResumeFileListProps {
  files: File[];
  uploadProgress: UploadProgress;
  uploadCvResponses: UploadCvResponses;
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

export const ResumeFileList: React.FC<ResumeFileListProps> = ({
  files,
  uploadProgress,
  uploadCvResponses,
  gradingProgressMap,
  isUploadingCv,
  isBulkUploadTriggered,
  isGrading,
  pipelineProgress = {},
  gradedCount = 0,
  totalForGrading = 0,
  onRemove,
  onRetry,
}) => (
  <div className="my-4">
    {files.map((file) => (
      <ResumeFileItem
        file={file}
        gradedCount={gradedCount}
        gradingProgressMap={gradingProgressMap}
        isBulkUploadTriggered={isBulkUploadTriggered}
        isGrading={isGrading}
        isUploadingCv={isUploadingCv}
        key={file.name}
        onRemove={onRemove}
        onRetry={onRetry}
        pipelineProgress={pipelineProgress}
        totalForGrading={totalForGrading}
        uploadCvResponse={uploadCvResponses[file.name] || null}
        uploadProgress={uploadProgress}
      />
    ))}
  </div>
);
