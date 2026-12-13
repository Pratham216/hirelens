import type { NavigateFunction } from "react-router-dom";
import type { PipelineCompleteData } from "@/components/overlays/upload-dialog-pipeline-types";
import { paths } from "@/routes/route-paths";
import { notify } from "@/services/notify";
import {
  BackgroundProcessingToast,
  playToastNotificationSound,
} from "../../components/feedback/background-processing-toast";
import {
  PROCESSING_TOAST_OPTIONS,
  processingCompleteToastId,
} from "./processing-toast-options";

const showResumeProcessingToast = (
  jobId: string,
  jobTitle: string,
  resumeCount: number,
  totalTimeMs?: number,
  failedCount?: number,
  onRetryFailed?: () => void,
  duplicateCount?: number,
  onViewJobNavigate?: (jobId: string) => void
): void => {
  playToastNotificationSound();
  notify.custom(
    (t) => (
      <BackgroundProcessingToast
        duplicateCount={duplicateCount}
        failedCount={failedCount}
        jobId={jobId}
        jobTitle={jobTitle}
        onClose={() => notify.dismiss(t.id)}
        onRetryFailed={
          onRetryFailed
            ? () => {
                notify.dismiss(t.id);
                onRetryFailed();
              }
            : undefined
        }
        onViewJob={() => {
          notify.dismiss(t.id);
          if (onViewJobNavigate) {
            onViewJobNavigate(jobId);
            return;
          }
          window.location.assign(paths.jobDetailPage(jobId));
        }}
        resumeCount={resumeCount}
        toastId={t.id}
        totalTimeMs={totalTimeMs}
      />
    ),
    {
      id: processingCompleteToastId(jobId),
      ...PROCESSING_TOAST_OPTIONS,
    }
  );
};

interface PipelineCompleteContext {
  clearBackgroundTasks: (jobId?: string) => void;
  navigate: NavigateFunction;
}

export function showUploadPipelineComplete(
  data: PipelineCompleteData,
  ctx: PipelineCompleteContext
): void {
  ctx.clearBackgroundTasks(data.jobId);

  notify.dismiss();
  showResumeProcessingToast(
    data.jobId,
    data.jobTitle,
    data.resumeCount,
    data.gradingTimeMs,
    data.failedCount,
    data.failedCount > 0
      ? () => {
          ctx.navigate(
            `${paths.jobDetail(data.jobId)}?page=0&retry=true&openUpload=true&retryNonce=${Date.now()}`
          );
        }
      : undefined,
    data.duplicateCount,
    (targetJobId) => ctx.navigate(paths.jobDetailPage(targetJobId))
  );
}

interface NoResumesLeftContext {
  duplicateCount: number;
  jobId: string;
  jobTitle: string;
  resumeCount: number;
  clearBackgroundTasks: (jobId?: string) => void;
  navigate: NavigateFunction;
}

export function showNoResumesLeftToAnalyze(ctx: NoResumesLeftContext): void {
  notify.dismiss();
  if (ctx.duplicateCount > 0) {
    ctx.clearBackgroundTasks(ctx.jobId);
    showResumeProcessingToast(
      ctx.jobId,
      ctx.jobTitle,
      ctx.resumeCount,
      undefined,
      0,
      undefined,
      ctx.duplicateCount,
      (targetJobId) => ctx.navigate(paths.jobDetailPage(targetJobId))
    );
  } else {
    notify.success("All resumes have been successfully processed!");
  }
}
