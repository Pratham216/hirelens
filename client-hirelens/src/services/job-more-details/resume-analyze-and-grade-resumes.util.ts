import { captureError } from "@/services/analytics";
import { cancelProcessing } from "@/services/job-more-details/cancel-processing.service";
import type {
  AnalyzeAndGradeResumesOptions,
} from "@/services/job-more-details/resume-analyze-and-grade-resumes-options.type";
import {
  completeAnalyzeAndGrade,
  handleAnalyzeAndGradePipelineError,
} from "@/services/job-more-details/resume-complete-analyze-and-grade.util";
import { initializeGradingProgressMap } from "@/services/job-more-details/resume-initialize-grading-progress-map.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import {
  createUploadResponseTracker,
  runResumeUploadPipeline,
} from "@/services/job-more-details/resume-run-resume-upload-pipeline.util";
import { timeTracker } from "@/utils/format/date-time";

export async function analyzeAndGradeResumes(
  ctx: ResumeServiceContext,
  options: AnalyzeAndGradeResumesOptions
): Promise<void> {
  const {
    uploadedResumes,
    setIsUploadingCv,
    setUploadProgress,
    setIsBulkUploadTriggered,
    setIsGrading,
    setGradingProgressMap,
  } = options;

  if (uploadedResumes.length === 0) {
    return;
  }

  setIsUploadingCv(true);
  setIsBulkUploadTriggered(true);
  setIsGrading(true);

  initializeGradingProgressMap(uploadedResumes, setGradingProgressMap);

  await cancelProcessing(ctx.jobId, { reset: true }).then(
    () => undefined,
    (e) => {
      captureError(e, {
        method: "analyzeAndGradeResumes",
        context: "Failed to reset cancellation flag",
      });
    }
  );
  ctx.abortController = new AbortController();

  const totalTimerId = timeTracker.startTimer("total-pipeline");

  options.onProgress?.({ phase: "analyzing" });

  const { currentResponses, updateResponse } = createUploadResponseTracker(
    options.uploadCvResponses,
    options.setUploadCvResponses
  );

  const resetPipelineFlags = () => {
    setIsUploadingCv(false);
    setIsBulkUploadTriggered(false);
    setIsGrading(false);
    setUploadProgress({});
  };

  await runResumeUploadPipeline({
    ctx,
    options,
    uploadedResumes,
    currentResponses,
    updateResponse,
  });

  if (ctx.abortController?.signal.aborted) {
    resetPipelineFlags();
    return;
  }

  timeTracker.endTimer(totalTimerId);
  const gradingTimeMs = timeTracker.getTotalTime();

  await completeAnalyzeAndGrade({
    ctx,
    options,
    uploadedResumes,
    currentResponses,
    gradingTimeMs,
  }).then(
    () => undefined,
    (error) => {
      const pipelineError = handleAnalyzeAndGradePipelineError(error, ctx);
      if (pipelineError) {
        captureError(new Error(pipelineError), {
          method: "analyzeAndGradeResumes",
          jobId: ctx.jobId,
        });
      }
    }
  );
  resetPipelineFlags();
}
