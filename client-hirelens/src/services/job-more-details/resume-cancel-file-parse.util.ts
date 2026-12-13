import type React from "react";
import { cancelProcessing } from "@/services/job-more-details/cancel-processing.service";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import type {
  GradingProgressMap,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";

export interface CancelFileParseOptions {
  errorMessage?: string;
  setUploadCvResponses?: React.Dispatch<
    React.SetStateAction<UploadCvResponses>
  >;
  setUploadProgress?: React.Dispatch<React.SetStateAction<UploadProgress>>;
  setGradingProgressMap?: React.Dispatch<
    React.SetStateAction<GradingProgressMap>
  >;
  setPipelineProgress?: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
}

export function cancelFileParse(
  ctx: ResumeServiceContext,
  fileName: string,
  options?: CancelFileParseOptions
): void {
  const controller = ctx.fileParseAbortControllers.get(fileName);
  if (controller) {
    controller.abort();
    ctx.fileParseAbortControllers.delete(fileName);
  }

  const processId = ctx.fileParseProcessIds.get(fileName);
  if (processId) {
    ctx.activeProcessIds.delete(processId);
    ctx.fileParseProcessIds.delete(fileName);
    cancelProcessing(processId);
  }

  const errorMessage = options?.errorMessage ?? "Parsing failed";
  ctx.fileParseCancelReasons.set(fileName, errorMessage);

  options?.setUploadCvResponses?.((prev) => ({
    ...prev,
    [fileName]: {
      success: false,
      error: errorMessage,
    },
  }));
  options?.setUploadProgress?.((prev) => ({
    ...prev,
    [fileName]: 0,
  }));
  options?.setGradingProgressMap?.((prev) => ({
    ...prev,
    [fileName]: {
      ...prev[fileName],
      progress: 0,
      done: false,
    },
  }));
  options?.setPipelineProgress?.((prev) => ({
    ...prev,
    [fileName]: "failed",
  }));
}
