import type React from "react";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";

export interface ActionButtonsProps {
  isUploadingCv: boolean;
  isGrading: boolean;
  isSuccess: boolean;
  failedResumesCount: number;
  duplicateCount?: number;
  onAnalyzeAndGradeClick: () => void;
  onRetryAllFailedClick: () => void;
  elapsedTime?: string;
  processingPhase?: "idle" | "analyzing" | "grading";
  gradedCount?: number;
  totalForGrading?: number;
  sourcedFromError?: string;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  isUploadingCv,
  isGrading,
  isSuccess,
  failedResumesCount,
  duplicateCount = 0,
  onAnalyzeAndGradeClick,
  onRetryAllFailedClick,
  elapsedTime,
  processingPhase = "idle",
  gradedCount = 0,
  totalForGrading = 0,
  sourcedFromError,
}) => {
  const isProcessing = isUploadingCv || isGrading;
  const buttonText = (() => {
    if (isSuccess) {
      return failedResumesCount > 0
        ? "Completed with Failures"
        : "Completed Successfully";
    }
    if (isProcessing) {
      const timePart = elapsedTime ? ` (${elapsedTime})` : "";
      if (processingPhase === "grading" && totalForGrading > 0) {
        return `Grading ${gradedCount}/${totalForGrading}...${timePart}`;
      }
      return `${gradedCount} / ${totalForGrading} Analyzing resumes...${timePart}`;
    }
    return "Analyze & Grade Resumes";
  })();

  return (
    <div className="mt-6 mb-4 w-full">
      {sourcedFromError ? (
        <p className="mb-3 text-center text-danger-600 text-sm">
          {sourcedFromError}
        </p>
      ) : null}
      <div className="flex justify-center gap-8">
        <PrimaryButton
          disabled={isProcessing || isSuccess}
          onClick={onAnalyzeAndGradeClick}
          size="sm"
          type="button"
        >
          {buttonText}
        </PrimaryButton>
      </div>
      {failedResumesCount > 0 && (
        <div className="mt-4 flex flex-col items-center gap-3">
          <div className="font-medium text-danger-600 text-sm">
            {failedResumesCount} resume{failedResumesCount === 1 ? "" : "s"}{" "}
            failed to analyze
          </div>
          <SecondaryButton
            onClick={onRetryAllFailedClick}
            tone="danger-outline"
            type="button"
          >
            Retry All Failed Resumes
          </SecondaryButton>
        </div>
      )}
      {duplicateCount > 0 && (
        <div className="mt-3 flex flex-col items-center">
          <div className="font-medium text-sm text-warning-600">
            {duplicateCount} duplicate resume{duplicateCount === 1 ? "" : "s"}{" "}
            found — candidate already applied
          </div>
        </div>
      )}
    </div>
  );
};
