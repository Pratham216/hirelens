import type React from "react";
import { UploadStepActionButtons } from "@/components/overlays/upload-dialog-step-action-buttons";
import { UploadStepProcessing } from "@/components/overlays/upload-dialog-step-processing";
import { UploadStepSourcingOptions } from "@/components/overlays/upload-dialog-step-sourcing-options";
import { ModalFrame } from "@/components/primitives/modal-frame";
import type { UploadCvResponses, UploadProgress } from "@/types/job";
import { isMenuOrSelectTarget } from "@/utils/validate/file";
import { useUploadDialogController } from "../../hooks/flow/upload-dialog-controller";
import { UploadDialogHeader } from "./upload-dialog-header";
import { UploadStepResumeList } from "./upload-dialog-resume-list";

export interface UploadDialogUploadFilesArgs {
  uploadedResumes: File[];
  setUploadedResumes: (files: File[]) => void;
  setUploadPopup: (value: boolean) => void;
  setUploadProgress: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>;
}

export interface UploadDialogProps {
  jobId: string;
  jobTitle?: string;
  onClose: (event: React.SyntheticEvent, reason: string) => void;
  fetchJobDetails: () => Promise<void>;
  isOpen: boolean;
  onOpenUploadDialog: () => void;
  initialFiles?: File[];

  onUploadFiles: (args: UploadDialogUploadFilesArgs) => void;
}

export const UploadDialog: React.FC<UploadDialogProps> = ({
  jobId,
  jobTitle = "",
  onClose,
  fetchJobDetails,
  isOpen,
  onOpenUploadDialog,
  initialFiles = [],
  onUploadFiles,
}) => {
  const ctrl = useUploadDialogController({
    jobId,
    jobTitle,
    onClose,
    fetchJobDetails,
    isOpen,
    onOpenUploadDialog,
    initialFiles,
  });

  return (
    <ModalFrame
      description="Upload and analyze candidate resumes for this job posting"
      onEscapeKeyDown={(e) => {
        e.preventDefault();
        ctrl.handleClose();
      }}
      onInteractOutside={(e) => {
        if (!isMenuOrSelectTarget(e.target as HTMLElement)) {
          e.preventDefault();
        }
      }}
      onOpenChange={(open) => {
        if (!open) {
          ctrl.handleClose();
        }
      }}
      onPointerDownOutside={(e) => {
        if (!isMenuOrSelectTarget(e.target as HTMLElement)) {
          e.preventDefault();
        }
      }}
      open={isOpen}
      title="Upload Resumes"
    >
      <div className="w-full p-8 text-black">
        <UploadDialogHeader
          isGrading={ctrl.isGrading}
          isUploadingCv={ctrl.isUploadingCv}
          onClose={ctrl.handleClose}
          onUploadClick={() => {
            onUploadFiles({
              uploadedResumes: ctrl.uploadedResumes,
              setUploadedResumes: ctrl.setUploadedResumes,
              setUploadPopup: onOpenUploadDialog,
              setUploadProgress: ctrl.setUploadProgress,
              setUploadCvResponses: ctrl.setUploadCvResponses,
            });
          }}
          uploadedResumesCount={ctrl.uploadedResumes.length}
        />

        <div className="mt-4">
          <div
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
              }
            }}
            role="none"
          >
            <UploadStepResumeList
              gradedCount={ctrl.gradedCount}
              gradingProgressMap={ctrl.gradingProgressMap}
              handleCloseUploadPopup={ctrl.handleCloseUploadPopup}
              isBulkUploadTriggered={ctrl.isBulkUploadTriggered}
              isGrading={ctrl.isGrading}
              isUploadingCv={ctrl.isUploadingCv}
              onClose={onClose}
              onRetry={ctrl.pipelineHandlers.handleSingleRetry}
              pipelineProgress={ctrl.pipelineProgress}
              setGradingProgressMap={ctrl.setGradingProgressMap}
              setUploadCvResponses={ctrl.setUploadCvResponses}
              setUploadedResumes={ctrl.setUploadedResumes}
              setUploadProgress={ctrl.setUploadProgress}
              sortedResumes={ctrl.sortedResumes}
              totalForGrading={ctrl.totalForGrading}
              uploadCvResponses={ctrl.uploadCvResponses}
              uploadedResumes={ctrl.uploadedResumes}
              uploadProgress={ctrl.uploadProgress}
            />

            <UploadStepProcessing
              isBulkUploadTriggered={ctrl.isBulkUploadTriggered}
              isCancelling={ctrl.isCancelling}
              isGrading={ctrl.isGrading}
              isUploadingCv={ctrl.isUploadingCv}
              onCancel={ctrl.handleCancelGrading}
              onContinueBackground={ctrl.handleClose}
            />

            <UploadStepSourcingOptions
              isGrading={ctrl.isGrading}
              isUploadingCv={ctrl.isUploadingCv}
              parserFlow={ctrl.parserFlow}
              setParserFlow={ctrl.setParserFlow}
              showParsingEngine={ctrl.showParsingEngine}
            />

            <UploadStepActionButtons
              actionButtonsRef={ctrl.actionButtonsRef}
              onAnalyzeAndGradeClick={
                ctrl.pipelineHandlers.handleAnalyzeAndGradeClick
              }
              onRetryAllFailedClick={
                ctrl.pipelineHandlers.handleRetryAllFailedClick
              }
              resumes={{
                uploadedResumes: ctrl.uploadedResumes,
                uploadCvResponses: ctrl.uploadCvResponses,
                duplicateCount: ctrl.duplicateCount,
                failedResumesCount: ctrl.resumeService.getFailedResumesCount(
                  ctrl.uploadedResumes,
                  ctrl.uploadCvResponses
                ),
                totalForGrading: ctrl.totalForGrading,
                gradedCount: ctrl.gradedCount,
              }}
              run={{
                isUploadingCv: ctrl.isUploadingCv,
                isGrading: ctrl.isGrading,
                isSuccess: ctrl.isSuccess,
                elapsedTime: ctrl.elapsedTime,
                sourcedFromError: ctrl.sourcedFromError,
              }}
            />
          </div>
        </div>
      </div>
    </ModalFrame>
  );
};
