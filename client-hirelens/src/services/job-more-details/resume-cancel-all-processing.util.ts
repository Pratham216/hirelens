import { captureError } from "@/services/analytics";
import { cancelProcessing } from "@/services/job-more-details/cancel-processing.service";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";

export function cancelAllProcessing(ctx: ResumeServiceContext): void {
  if (ctx.abortController) {
    ctx.abortController.abort();
  }
  for (const controller of ctx.fileParseAbortControllers.values()) {
    controller.abort();
  }
  ctx.fileParseAbortControllers.clear();
  ctx.fileParseProcessIds.clear();
  ctx.fileParseCancelReasons.clear();
  for (const processId of ctx.activeProcessIds) {
    cancelProcessing(processId).catch((err) => {
      captureError(err, {
        message: "Error cancelling backend processing for task:",
        processId,
      });
    });
  }
  ctx.activeProcessIds.clear();
}
