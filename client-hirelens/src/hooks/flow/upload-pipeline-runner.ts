import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { UploadPipelineHandlersParams } from "@/components/overlays/upload-dialog-pipeline-types";
import type { ResumeService } from "@/services/job-more-details/resume-service";
import { notify } from "@/services/notify";
import { useProcessingTasksStore } from "@/store/stores/processing-tasks-store";
import { showUploadPipelineComplete } from "@/utils/error/processing-toasts-pipeline";
import { runUploadAnalyzePipeline } from "@/utils/file/upload";
import { useUploadAnalyzeActions } from "./upload-analyze-actions";
import { useUploadRetryActions } from "./upload-retry-actions";

export function useUploadPipelineHandlers(
  params: UploadPipelineHandlersParams & { resumeService: ResumeService }
) {
  const { runAnalyzePipeline } = useUploadPipelineRunner(params);

  const { handleAnalyzeAndGradeClick } = useUploadAnalyzeActions({
    ...params,
    runAnalyzePipeline,
  });

  const { handleRetryAllFailedClick, handleSingleRetry } =
    useUploadRetryActions({
      ...params,
      runAnalyzePipeline,
    });

  return {
    handleAnalyzeAndGradeClick,
    handleRetryAllFailedClick,
    handleSingleRetry,
  };
}

function useUploadPipelineRunner(
  params: UploadPipelineHandlersParams & { resumeService: ResumeService }
) {
  const navigate = useNavigate();
  const { job, upload, flow, live, setters, callbacks, resumeService } = params;

  const handlePipelineComplete = useCallback(
    (data: Parameters<typeof showUploadPipelineComplete>[0]) => {
      showUploadPipelineComplete(data, {
        clearBackgroundTasks: callbacks.clearBackgroundTasks,
        navigate,
      });
      params.requestAutoClose();
    },
    [callbacks.clearBackgroundTasks, navigate, params.requestAutoClose]
  );

  const runAnalyzePipeline = useCallback(
    async (resumesToProcess: File[]) => {
      if (resumesToProcess.length === 0) {
        notify.error("No resumes to process");
        return;
      }
      notify.dismiss();
      notify.loading(`Processing ${resumesToProcess.length} resumes...`);
      await runUploadAnalyzePipeline({
        resumeService,
        resumesToProcess,
        uploadCvResponses: upload.uploadCvResponses,
        setIsUploadingCv: setters.setIsUploadingCv,
        safeSetUploadProgress: setters.safeSetUploadProgress,
        setUploadCvResponses: setters.setUploadCvResponses,
        stageOfBulkUpload: flow.stageOfBulkUpload,
        sourcedFrom: flow.sourcedFrom,
        selectedReasons: flow.selectedReasons,
        setGradingProgressMap: setters.setGradingProgressMap,
        showParsingEngine: flow.showParsingEngine,
        parserFlow: flow.parserFlow,
        safeSetIsBulkUploadTriggered: setters.safeSetIsBulkUploadTriggered,
        safeSetIsGrading: setters.safeSetIsGrading,
        isClosing: live.isClosing,
        setIsSuccess: setters.setIsSuccess,
        fetchJobDetails: callbacks.fetchJobDetails,
        handleCloseUploadPopup: callbacks.handleCloseUploadPopup,
        jobTitle: job.jobTitle,
        setPipelineProgress: setters.setPipelineProgress,
        onClose: callbacks.onClose,
        handleSaveFailedResumes: callbacks.handleSaveFailedResumes,
        onFileOutcome: (outcome) => {
          if (outcome.silent) {
            return;
          }
          if (outcome.dismissFirst) {
            notify.dismiss();
          }
          if (outcome.success) {
            notify.success(outcome.message);
          } else {
            notify.error(outcome.message);
          }
        },
        onLinksQueued: (count) => {
          notify.success(
            `Interview links queued for ${count} candidate(s). Links will be generated in the background.`
          );
        },
        onGradingTaskStarted: (processId) => {
          const store = useProcessingTasksStore.getState();
          if (!store.sessionsByJobId[job.jobId]) {
            store.startSession({
              jobId: job.jobId,
              jobTitle: job.jobTitle,
              startedAt: Date.now(),
              duplicateCount: upload.duplicateCount,
            });
          }
          const session = store.sessionsByJobId[job.jobId];
          store.registerTask({
            taskId: processId,
            jobId: job.jobId,
            jobTitle: job.jobTitle,
            startedAt: session?.startedAt ?? Date.now(),
            duplicateCount: upload.duplicateCount,
          });
        },
        onComplete: handlePipelineComplete,
      }).then(
        () => undefined,
        (error) => {
          if (error instanceof Error) {
            notify.error(error.message);
          }
          throw error;
        }
      );
    },
    [
      resumeService,
      upload.uploadCvResponses,
      upload.duplicateCount,
      setters.setIsUploadingCv,
      setters.safeSetUploadProgress,
      setters.setUploadCvResponses,
      flow.stageOfBulkUpload,
      flow.sourcedFrom,
      flow.selectedReasons,
      setters.setGradingProgressMap,
      flow.showParsingEngine,
      flow.parserFlow,
      setters.safeSetIsBulkUploadTriggered,
      setters.safeSetIsGrading,
      live.isClosing,
      setters.setIsSuccess,
      callbacks.fetchJobDetails,
      callbacks.handleCloseUploadPopup,
      job.jobId,
      job.jobTitle,
      setters.setPipelineProgress,
      callbacks.onClose,
      callbacks.handleSaveFailedResumes,
      handlePipelineComplete,
    ]
  );

  return { runAnalyzePipeline };
}
