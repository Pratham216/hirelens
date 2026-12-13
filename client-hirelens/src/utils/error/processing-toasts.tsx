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

export function showGlobalProcessingToast(params: {
  jobId: string;
  jobTitle: string;
  processedCount: number;
  failedCount: number;
  onNavigate: (path: string) => void;
  duplicateCount?: number;
  totalTimeMs?: number;
}): void {
  const {
    jobId,
    jobTitle,
    processedCount,
    failedCount,
    onNavigate,
    duplicateCount,
    totalTimeMs,
  } = params;

  playToastNotificationSound();
  notify.dismiss(processingCompleteToastId(jobId));
  notify.custom(
    (t) => (
      <BackgroundProcessingToast
        duplicateCount={duplicateCount}
        failedCount={failedCount}
        jobId={jobId}
        jobTitle={jobTitle}
        onClose={() => notify.dismiss(t.id)}
        onRetryFailed={
          failedCount > 0
            ? () => {
                notify.dismiss(t.id);
                onNavigate(
                  `${paths.jobDetail(jobId)}?page=0&retry=true&openUpload=true&retryNonce=${Date.now()}`
                );
              }
            : undefined
        }
        onViewJob={() => {
          notify.dismiss(t.id);
          onNavigate(paths.jobDetailPage(jobId));
        }}
        resumeCount={processedCount}
        toastId={t.id}
        totalTimeMs={totalTimeMs}
      />
    ),
    {
      id: processingCompleteToastId(jobId),
      ...PROCESSING_TOAST_OPTIONS,
    }
  );
}

export const showImportProcessingToast = (
  importedCount: number,
  sourceJobTitle: string,
  skippedCount: number,
  targetJobId: string,
  onNavigate: (jobId: string) => void,
  totalTimeMs?: number
): void => {
  playToastNotificationSound();
  notify.dismiss(processingCompleteToastId(targetJobId));
  notify.custom(
    (t) => (
      <BackgroundProcessingToast
        containerClassName="pt-4"
        duplicateCount={skippedCount}
        duplicateTextOverride={`⚠️ ${skippedCount} candidate${skippedCount === 1 ? "" : "s"} already in this job — skipped`}
        jobId={targetJobId}
        jobTitle={sourceJobTitle}
        onClose={() => notify.dismiss(t.id)}
        onViewJob={() => {
          notify.dismiss(t.id);
          onNavigate(targetJobId);
        }}
        resumeCount={importedCount}
        subtitleOverride={`Imported from: "${sourceJobTitle}"`}
        titleOverride={`${importedCount} candidate${importedCount === 1 ? "" : "s"} imported & graded!`}
        toastId={t.id}
        totalTimeMs={totalTimeMs}
      />
    ),
    {
      id: processingCompleteToastId(targetJobId),
      ...PROCESSING_TOAST_OPTIONS,
    }
  );
};

export function toastUploadResults(
  uploadedCount: number,
  failedCount: number
): void {
  if (failedCount === 0) {
    notify.success(
      uploadedCount === 1
        ? "File uploaded successfully"
        : `${uploadedCount} files uploaded successfully`
    );
    return;
  }
  if (uploadedCount > 0) {
    notify.error(
      `${uploadedCount} uploaded, ${failedCount} failed. Please retry failed files.`
    );
    return;
  }
  notify.error("Failed to upload files");
}

export function toastRejectedFileTypes(
  selectedCount: number,
  allowedCount: number
): void {
  const rejectedCount = selectedCount - allowedCount;
  if (rejectedCount <= 0) {
    return;
  }
  notify.error(
    rejectedCount === selectedCount
      ? "Only PDF and DOCX files are allowed"
      : `${rejectedCount} file(s) skipped — only PDF and DOCX allowed`
  );
}
