import type React from "react";
import type { UploadCvResponses } from "@/types/job";
import { ActionButtons } from "./upload-dialog-action-buttons";

interface UploadResumesGroup {
  uploadedResumes: File[];
  uploadCvResponses: UploadCvResponses;
  duplicateCount: number;
  failedResumesCount: number;
  totalForGrading: number;
  gradedCount: number;
}

interface UploadRunState {
  isUploadingCv: boolean;
  isGrading: boolean;
  isSuccess: boolean;
  elapsedTime: string;
  sourcedFromError: string;
}

export interface UploadStepActionButtonsProps {
  actionButtonsRef: React.RefObject<HTMLDivElement | null>;
  resumes: UploadResumesGroup;
  run: UploadRunState;
  onAnalyzeAndGradeClick: () => void;
  onRetryAllFailedClick: () => void;
}

export function UploadStepActionButtons({
  actionButtonsRef,
  resumes,
  run,
  onAnalyzeAndGradeClick,
  onRetryAllFailedClick,
}: UploadStepActionButtonsProps) {
  return (
    <div ref={actionButtonsRef}>
      <ActionButtons
        duplicateCount={resumes.duplicateCount}
        elapsedTime={run.elapsedTime}
        failedResumesCount={resumes.failedResumesCount}
        gradedCount={resumes.gradedCount}
        isGrading={run.isGrading}
        isSuccess={run.isSuccess}
        isUploadingCv={run.isUploadingCv}
        onAnalyzeAndGradeClick={onAnalyzeAndGradeClick}
        onRetryAllFailedClick={onRetryAllFailedClick}
        sourcedFromError={run.sourcedFromError}
        totalForGrading={resumes.totalForGrading}
      />
    </div>
  );
}
