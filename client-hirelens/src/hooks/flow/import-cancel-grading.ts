import { useCallback, useState } from "react";
import { captureError } from "@/services/analytics";
import { cancelProcessing } from "@/services/job-more-details/cancel-processing.service";
import { cancelBulkImport } from "@/services/job-more-details/candidate-import.service";
import type { ResumeService } from "@/services/job-more-details/resume-service";
import { notify } from "@/services/notify";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";

export interface UseCancelGradingProps {
  jobId: string;
  resumeService: ResumeService | null;
  setIsUploadingCv: (value: boolean) => void;
  setIsGrading: (value: boolean) => void;
  setIsBulkUploadTriggered: (value: boolean) => void;
  onClose: (event: React.SyntheticEvent, reason: string) => void;
  handleCloseUploadPopup: () => void;
  setUploadedResumes: (files: File[]) => void;
  setUploadProgress: (progress: UploadProgress) => void;
  setUploadCvResponses: (responses: UploadCvResponses) => void;
  setGradingProgressMap: (map: GradingProgressMap) => void;
}

export const useCancelGrading = ({
  jobId,
  resumeService,
  setIsUploadingCv,
  setIsGrading,
  setIsBulkUploadTriggered,
  onClose,
  handleCloseUploadPopup,
  setUploadedResumes,
  setUploadProgress,
  setUploadCvResponses,
  setGradingProgressMap,
}: UseCancelGradingProps) => {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancelGrading = useCallback(() => {
    setIsCancelling(true);

    if (resumeService) {
      resumeService.cancel();
    }

    setIsUploadingCv(false);
    setIsGrading(false);
    setIsBulkUploadTriggered(false);
    setUploadProgress({});
    setUploadCvResponses({});
    setGradingProgressMap({});

    cancelProcessing(jobId).catch((error) => {
      captureError(error, { message: "Error cancelling backend processing:" });
    });

    setUploadedResumes([]);

    handleCloseUploadPopup();
    onClose({} as React.SyntheticEvent, "cancel");

    notify.dismiss();
    notify.success("Grading cancelled successfully");

    setIsCancelling(false);
  }, [
    jobId,
    resumeService,
    setIsUploadingCv,
    setIsGrading,
    setIsBulkUploadTriggered,
    onClose,
    handleCloseUploadPopup,
    setUploadedResumes,
    setUploadProgress,
    setUploadCvResponses,
    setGradingProgressMap,
  ]);

  return { handleCancelGrading, isCancelling };
};

export interface UseImportCancelCleanupParams {
  targetJobId: string;
  onImportDone: () => void;
  onClose: () => void;
  resetState: (full?: boolean) => void;
  setPhase: React.Dispatch<React.SetStateAction<"select" | "grading">>;
  setCandidates: React.Dispatch<
    React.SetStateAction<
      import("@/types/job-more-details").ImportCandidatePreview[]
    >
  >;
  setSkippedCandidates: React.Dispatch<
    React.SetStateAction<
      import("@/types/job-more-details").SkippedCandidatePreview[]
    >
  >;
  setImportCount: React.Dispatch<React.SetStateAction<number>>;
  setSkippedCount: React.Dispatch<React.SetStateAction<number>>;
  importedApplicationIds: string[];
  setImportedApplicationIds: React.Dispatch<React.SetStateAction<string[]>>;
  handleCancel: () => void;
}

export function useImportCancelCleanup({
  targetJobId,
  onImportDone,
  onClose,
  resetState,
  setPhase,
  setCandidates,
  setSkippedCandidates,
  setImportCount,
  setSkippedCount,
  importedApplicationIds,
  setImportedApplicationIds,
  handleCancel,
}: UseImportCancelCleanupParams) {
  const handleCancelGrading = useCallback(() => {
    const applicationIds = [...importedApplicationIds];

    handleCancel();
    setImportedApplicationIds([]);
    setCandidates([]);
    setSkippedCandidates([]);
    setImportCount(0);
    setSkippedCount(0);
    setPhase("select");
    onClose();

    const runCancelCleanup = async () => {
      await cancelProcessing(targetJobId).then(
        async () => {
          if (applicationIds.length > 0) {
            await cancelBulkImport(targetJobId, applicationIds);
          }
          await cancelProcessing(targetJobId, { reset: true });
          onImportDone();
          resetState(true);
        },
        () => {
          notify.error(
            "Failed to fully cancel import. Please refresh the page."
          );
          onImportDone();
          resetState(true);
        }
      );
    };

    runCancelCleanup();
  }, [
    handleCancel,
    importedApplicationIds,
    setImportedApplicationIds,
    onClose,
    onImportDone,
    resetState,
    setCandidates,
    setImportCount,
    setPhase,
    setSkippedCandidates,
    setSkippedCount,
    targetJobId,
  ]);

  return { handleCancelGrading };
}
