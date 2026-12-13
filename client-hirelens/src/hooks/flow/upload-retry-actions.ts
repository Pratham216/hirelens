import { useCallback } from "react";
import type { UploadPipelineHandlersParams } from "@/components/overlays/upload-dialog-pipeline-types";
import { notify } from "@/services/notify";
import { getFailedResumesToRetry } from "@/utils/file/upload";

interface UseUploadRetryActionsParams extends UploadPipelineHandlersParams {
  runAnalyzePipeline: (resumesToProcess: File[]) => Promise<void>;
}

export function useUploadRetryActions({
  upload,
  setters,
  callbacks,
  runAnalyzePipeline,
}: UseUploadRetryActionsParams) {
  const handleRetryAllFailedClick = useCallback(async () => {
    if (!callbacks.ensureSourcedFromSelected()) {
      return;
    }

    const resumesToRetry = getFailedResumesToRetry(
      upload.uploadedResumes,
      upload.uploadCvResponses
    );

    if (resumesToRetry.length === 0) {
      notify.dismiss();
      notify.success("No failed resumes to retry.");
      return;
    }

    setters.setIsBulkUploadTriggered(true);
    setters.setIsUploadingCv(true);

    await runAnalyzePipeline(resumesToRetry).then(
      () => undefined,
      () => {
        setters.setIsUploadingCv(false);
        setters.setIsBulkUploadTriggered(false);
      }
    );
  }, [
    callbacks.ensureSourcedFromSelected,
    upload.uploadedResumes,
    upload.uploadCvResponses,
    setters.setIsBulkUploadTriggered,
    setters.setIsUploadingCv,
    runAnalyzePipeline,
  ]);

  const handleSingleRetry = useCallback(
    async (file: File) => {
      if (!callbacks.ensureSourcedFromSelected()) {
        return;
      }

      setters.setIsBulkUploadTriggered(true);
      setters.setIsGrading(true);
      setters.setIsSuccess(false);

      await runAnalyzePipeline([file]);
    },
    [
      callbacks.ensureSourcedFromSelected,
      setters.setIsBulkUploadTriggered,
      setters.setIsGrading,
      setters.setIsSuccess,
      runAnalyzePipeline,
    ]
  );

  return { handleRetryAllFailedClick, handleSingleRetry };
}
