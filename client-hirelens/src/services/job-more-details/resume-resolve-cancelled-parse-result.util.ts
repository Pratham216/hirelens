import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import type { UploadCvResponse } from "@/types/job";

export function resolveCancelledParseResult(
  ctx: ResumeServiceContext,
  fileName: string,
  parseResponse: UploadCvResponse,
  fileAbort: AbortController
): { success: false; error: string; shouldRetry: false } | null {
  const wasCancelled =
    ctx.abortController?.signal.aborted ||
    fileAbort.signal.aborted ||
    parseResponse.error === "Cancelled by user";

  if (!wasCancelled) {
    ctx.fileParseCancelReasons.delete(fileName);
    return null;
  }

  const cancelReason =
    ctx.fileParseCancelReasons.get(fileName) ||
    parseResponse.error ||
    "Parsing failed";
  ctx.fileParseCancelReasons.delete(fileName);
  return {
    success: false,
    error: cancelReason,
    shouldRetry: false,
  };
}
