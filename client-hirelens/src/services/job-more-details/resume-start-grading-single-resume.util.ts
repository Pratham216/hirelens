import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import { waitForProcessingTask } from "@hirelens/realtime/wait-for-processing-task";
import type React from "react";
import { captureError } from "@/services/analytics";
import {
  getGradingTaskSnapshot,
  startBulkGrading,
} from "@/services/job-more-details/cv-grading.service";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import { setBatchGradingProgress } from "@/services/job-more-details/resume-set-batch-grading-progress.util";
import type { GradingProgressMap, UploadCvResponses } from "@/types/job";

export async function startGradingSingleResume(
  ctx: ResumeServiceContext,
  options: {
    file: File;
    response: UploadCvResponses[string];
    stageOfBulkUpload: string;
    sourcedFrom?: string;
    selectedReasons: string[];
    gradingEngine?: "gpt" | "claude";
    setGradingProgressMap: React.Dispatch<
      React.SetStateAction<GradingProgressMap>
    >;
    setPipelineProgress?: React.Dispatch<
      React.SetStateAction<Record<string, string>>
    >;
    onProgress?: (data: {
      phase: "grading";
      graded: number;
      total: number;
    }) => void;
    uploadedResumesCount: number;
    incrementTotalGraded: () => void;
    onGradingTaskStarted?: (processId: string) => void;
  }
): Promise<void> {
  const {
    file,
    response,
    stageOfBulkUpload,
    sourcedFrom,
    selectedReasons,
    gradingEngine,
    setGradingProgressMap,
    setPipelineProgress,
    incrementTotalGraded,
    onGradingTaskStarted,
  } = options;

  if (ctx.abortController?.signal.aborted) {
    return;
  }

  const requestData = {
    contentArray: [response.cvContent],
    fileUrl: [response.fileUrl],
    ...(stageOfBulkUpload === HIRING_STAGES.REJECTED &&
    selectedReasons.length > 0
      ? { rejectionReasons: selectedReasons }
      : {}),
  };

  if (setPipelineProgress) {
    setPipelineProgress((prev) => ({ ...prev, [file.name]: "grading" }));
  }
  setBatchGradingProgress([file], 40, setGradingProgressMap);

  setTimeout(() => {
    setBatchGradingProgress([file], 70, setGradingProgressMap);
  }, 400);
  setTimeout(() => {
    setBatchGradingProgress([file], 90, setGradingProgressMap);
  }, 800);

  const markGradingFailed = () => {
    if (setPipelineProgress) {
      setPipelineProgress((prev) => ({ ...prev, [file.name]: "failed" }));
    }
  };

  const processId = await startBulkGrading(
    ctx.jobId,
    requestData,
    stageOfBulkUpload,
    sourcedFrom,
    gradingEngine
  ).then(
    (resolved) => resolved,
    (error) => {
      captureError(error, {
        method: "startGradingSingleResume",
        jobId: ctx.jobId,
      });
      return null;
    }
  );
  if (!processId) {
    markGradingFailed();
    return;
  }
  ctx.activeProcessIds.add(processId);

  onGradingTaskStarted?.(processId);

  const outcome = await waitForProcessingTask({
    taskId: processId,
    fetchTask: (taskId) => getGradingTaskSnapshot(taskId),
  }).then(
    (resolved) => resolved,
    (error) => {
      captureError(error, {
        method: "startGradingSingleResume",
        jobId: ctx.jobId,
      });
      return null;
    }
  );
  if (!outcome) {
    markGradingFailed();
    return;
  }
  if (outcome.status === "failed") {
    captureError(new Error(outcome.error || "Grading process failed"), {
      method: "startGradingSingleResume",
      jobId: ctx.jobId,
    });
    markGradingFailed();
    return;
  }
  ctx.activeProcessIds.delete(processId);

  setBatchGradingProgress([file], 100, setGradingProgressMap);
  if (setPipelineProgress) {
    setPipelineProgress((prev) => ({ ...prev, [file.name]: "completed" }));
  }

  incrementTotalGraded();
}
