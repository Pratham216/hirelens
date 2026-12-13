import type React from "react";
import { useCallback } from "react";
import JobPreviewContent from "@/components/data-display/job-preview-content";
import { ModalFrame } from "@/components/primitives/modal-frame";
import { ErrorState, Loader } from "@/components/primitives/ui-kit";
import { useJobPreviewQuery } from "@/hooks/query/use-job-queries";
import { useFinalPreviewState } from "../../hooks/flow/final-preview-state";
import { useJobPreviewModalActions } from "../../hooks/media/job-preview-modal-actions";
import { useUpdateSalaryVisibilityMutation } from "../../hooks/mutation/job-mutations-helpers";

interface JobPreviewModalProps {
  isVisible: boolean;
  jobId: string | null;
  onClose: () => void;
}

const JobPreviewModal: React.FC<JobPreviewModalProps> = ({
  isVisible,
  jobId,
  onClose,
}) => {
  const {
    data: jobDetailData,
    isLoading: loading,
    error: queryError,
  } = useJobPreviewQuery(isVisible && jobId ? jobId : null);

  const updateSalaryVisibilityMutation =
    useUpdateSalaryVisibilityMutation(jobId);

  const { jdState } = useFinalPreviewState();

  const {
    handleEditJobHeader,
    handleEditScreeningCriteria,
    closePreview,
  } = useJobPreviewModalActions({ isVisible, jobId, jobDetailData, onClose });

  const closeModal = useCallback(() => {
    closePreview();
    onClose();
  }, [closePreview, onClose]);

  let error: string | null = null;
  if (queryError) {
    if (queryError instanceof Error) {
      error = queryError.message;
    } else {
      error = "Failed to load job preview";
    }
  }

  const showContent =
    !(loading || error) && !!jobDetailData && !!jdState.jobTitle;

  return (
    <ModalFrame
      className="max-w-300"
      description="Preview the job posting as candidates see it"
      onOpenChange={(open) => {
        if (!open) {
          closeModal();
        }
      }}
      open={isVisible && jobId !== null}
      title="Job Preview"
    >
      {!!loading && <Loader fullPage={false} message="Loading preview..." />}

      {!!error && <ErrorState error={error} title="Preview failed" />}

      {!!showContent && (
        <div className="p-6 text-black">
          <div className="">
            <JobPreviewContent
              onEditScreeningCriteria={handleEditScreeningCriteria}
              onEditJobHeader={handleEditJobHeader}
              onSalaryVisibilityChange={(visible: boolean) => {
                updateSalaryVisibilityMutation.mutate(visible);
              }}
              organizationProfileName={jobDetailData?.organizationProfileName}
            />
          </div>
        </div>
      )}
    </ModalFrame>
  );
};

export { JobPreviewModal };
