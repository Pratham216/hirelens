import type React from "react";
import type { AnalyzeAndGradeResumesOptions } from "@/services/job-more-details/resume-analyze-and-grade-resumes-options.type";
import { createResumeBatchDuplicateTracker } from "@/services/job-more-details/resume-batch-duplicate-tracker.util";
import { processSingleResume } from "@/services/job-more-details/resume-process-single-resume.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import { startGradingSingleResume } from "@/services/job-more-details/resume-start-grading-single-resume.util";
import type { UploadCvResponses } from "@/types/job";

const MAX_CONCURRENT_GRADING = 50;

interface RunResumePipelineParams {
  ctx: ResumeServiceContext;
  options: AnalyzeAndGradeResumesOptions;
  uploadedResumes: File[];
  currentResponses: UploadCvResponses;
  updateResponse: (
    fileName: string,
    response: UploadCvResponses[string]
  ) => void;
}

export async function runResumeUploadPipeline({
  ctx,
  options,
  uploadedResumes,
  currentResponses,
  updateResponse,
}: RunResumePipelineParams): Promise<void> {
  const { setGradingProgressMap } = options;
  const batchTracker = createResumeBatchDuplicateTracker();
  const inFlightGrading: Promise<void>[] = [];
  let totalGraded = 0;

  options.onProgress?.({
    phase: "grading",
    graded: 0,
    total: uploadedResumes.length,
  });

  const startGradingWithConcurrencyControl = async (
    file: File,
    response: UploadCvResponses[string]
  ): Promise<void> => {
    while (inFlightGrading.length >= MAX_CONCURRENT_GRADING) {
      await Promise.race(inFlightGrading);
    }

    const gradingPromise = startGradingSingleResume(ctx, {
      file,
      response,
      stageOfBulkUpload: options.stageOfBulkUpload,
      sourcedFrom: options.sourcedFrom,
      selectedReasons: options.selectedReasons,
      gradingEngine: options.gradingEngine,
      setGradingProgressMap,
      setPipelineProgress: options.setPipelineProgress,
      onProgress: options.onProgress,
      uploadedResumesCount: uploadedResumes.length,
      onGradingTaskStarted: options.onGradingTaskStarted,
      incrementTotalGraded: () => {
        totalGraded++;
        options.onProgress?.({
          phase: "grading",
          graded: totalGraded,
          total: uploadedResumes.length,
        });
      },
    });

    inFlightGrading.push(gradingPromise);
    const removeFromInFlight = () => {
      const index = inFlightGrading.indexOf(gradingPromise);
      if (index > -1) {
        inFlightGrading.splice(index, 1);
      }
    };
    gradingPromise.then(removeFromInFlight, removeFromInFlight);
  };

  const pipelinePromises = uploadedResumes.map((file, index) =>
    (async () => {
      if (ctx.abortController?.signal.aborted) {
        return;
      }

      const batchFileKey = `${index}:${file.name}`;
      const anaResult = await processSingleResume(ctx, file, {
        responseTracker: currentResponses,
        updateResponse,
        setUploadProgress: options.setUploadProgress,
        setUploadCvResponses: options.setUploadCvResponses,
        setGradingProgressMap,
        setPipelineProgress: options.setPipelineProgress,
        parserFlow: options.parserFlow,
        onFileOutcome: options.onFileOutcome,
        batchTracker,
        batchFileKey,
      });

      if (ctx.abortController?.signal.aborted) {
        return;
      }

      if (anaResult.success && anaResult.response) {
        await startGradingWithConcurrencyControl(file, anaResult.response);
      }
    })()
  );

  await Promise.all(pipelinePromises);

  if (inFlightGrading.length > 0) {
    await Promise.all(inFlightGrading);
  }
}

export function createUploadResponseTracker(
  initialResponses: UploadCvResponses,
  setUploadCvResponses: React.Dispatch<React.SetStateAction<UploadCvResponses>>
): {
  currentResponses: UploadCvResponses;
  updateResponse: (
    fileName: string,
    response: UploadCvResponses[string]
  ) => void;
} {
  const currentResponses: UploadCvResponses = { ...initialResponses };

  const updateResponse = (
    fileName: string,
    response: UploadCvResponses[string]
  ) => {
    currentResponses[fileName] = response;
    setUploadCvResponses((prev) => ({
      ...prev,
      [fileName]: response,
    }));
  };

  return { currentResponses, updateResponse };
}
