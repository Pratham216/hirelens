import type React from "react";
import { ResumeFileList } from "@/components/feedback/resume-file-list";
import type { UploadCvResponses } from "@/types/job";
import { removeResume } from "@/utils/file/upload";

export interface UploadStepResumeListProps {
  sortedResumes: File[];
  gradedCount: number;
  gradingProgressMap: Record<string, { progress?: number; done?: boolean }>;
  isBulkUploadTriggered: boolean;
  isGrading: boolean;
  isUploadingCv: boolean;
  pipelineProgress: Record<string, string>;
  totalForGrading: number;
  uploadCvResponses: UploadCvResponses;
  uploadProgress: Record<string, number>;
  uploadedResumes: File[];
  setUploadedResumes: React.Dispatch<React.SetStateAction<File[]>>;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
  setUploadProgress: React.Dispatch<
    React.SetStateAction<Record<string, number>>
  >;
  setGradingProgressMap: React.Dispatch<
    React.SetStateAction<Record<string, { progress?: number; done?: boolean }>>
  >;
  handleCloseUploadPopup: () => void;
  onClose: (event: React.SyntheticEvent, reason: string) => void;
  onRetry: (file: File) => void;
}

export function UploadStepResumeList({
  sortedResumes,
  gradedCount,
  gradingProgressMap,
  isBulkUploadTriggered,
  isGrading,
  isUploadingCv,
  pipelineProgress,
  totalForGrading,
  uploadCvResponses,
  uploadProgress,
  uploadedResumes,
  setUploadedResumes,
  setUploadCvResponses,
  setUploadProgress,
  setGradingProgressMap,
  handleCloseUploadPopup,
  onClose,
  onRetry,
}: UploadStepResumeListProps) {
  return (
    <ResumeFileList
      files={sortedResumes}
      gradedCount={gradedCount}
      gradingProgressMap={gradingProgressMap}
      isBulkUploadTriggered={isBulkUploadTriggered}
      isGrading={isGrading}
      isUploadingCv={isUploadingCv}
      onRemove={(fileName) => {
        removeResume({
          fileName,
          uploadedResumes,
          setUploadedResumes,
          setUploadCvResponses,
          setUploadProgress,
          setGradingProgressMap,
          handleCloseUploadPopup: () => {
            handleCloseUploadPopup();
            onClose({} as React.SyntheticEvent, "close");
          },
        });
      }}
      onRetry={onRetry}
      pipelineProgress={pipelineProgress}
      totalForGrading={totalForGrading}
      uploadCvResponses={uploadCvResponses}
      uploadProgress={uploadProgress}
    />
  );
}
