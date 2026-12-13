import { UploadProcessActions } from "@/components/feedback/upload-process-actions";
import { BackgroundProcessingNotice } from "../feedback/progress-badges";

export interface UploadStepProcessingProps {
  isUploadingCv: boolean;
  isGrading: boolean;
  isBulkUploadTriggered: boolean;
  isCancelling: boolean;
  onCancel: () => void;
  onContinueBackground: () => void;
}

export function UploadStepProcessing({
  isUploadingCv,
  isGrading,
  isBulkUploadTriggered,
  isCancelling,
  onCancel,
  onContinueBackground,
}: UploadStepProcessingProps) {
  const isProcessing = isUploadingCv || isGrading || isBulkUploadTriggered;

  if (!isProcessing) {
    return null;
  }

  return (
    <>
      <BackgroundProcessingNotice />
      <UploadProcessActions
        isCancelling={isCancelling}
        onCancel={onCancel}
        onContinueBackground={onContinueBackground}
      />
    </>
  );
}
