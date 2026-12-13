import { cn } from "@hirelens/client-utils/cn";
import { ChevronRight, X } from "lucide-react";
import type React from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { OverlayButton } from "@/components/primitives/overlay-button";
import { formatDurationMs } from "@/utils/format/date-time";
import {
  MixedFailureSection,
  PureFailureSection,
} from "./toast-failure-sections";
import { ToastHeader } from "./toast-header";

export interface BackgroundProcessingToastProps {
  resumeCount: number;
  jobTitle: string;
  jobId: string;
  toastId: string;
  onViewJob: () => void;
  totalTimeMs?: number;
  onClose?: () => void;
  failedCount?: number;
  duplicateCount?: number;
  onRetryFailed?: () => void;

  titleOverride?: string;
  subtitleOverride?: React.ReactNode;
  duplicateTextOverride?: string;
  containerClassName?: string;
  perItemText?: string;
}

export function playToastNotificationSound(): void {
  try {
    interface WindowWithWebkitAudio {
      webkitAudioContext?: typeof AudioContext;
    }
    const AudioCtor =
      window.AudioContext ??
      (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtor) {
      return;
    }
    const audioContext = new AudioCtor();
    audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.3
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
    oscillator.onended = () => {
      audioContext.close();
    };
  } catch {
    return;
  }
}

export const BackgroundProcessingToast: React.FC<
  BackgroundProcessingToastProps
> = ({
  resumeCount,
  jobTitle,
  jobId: _jobId,
  onViewJob,
  totalTimeMs,
  onClose,
  failedCount,
  duplicateCount = 0,
  onRetryFailed,
  titleOverride,
  subtitleOverride,
  duplicateTextOverride,
  containerClassName,
  perItemText,
}) => {
  const totalTimeFormatted =
    totalTimeMs === undefined ? null : formatDurationMs(totalTimeMs);
  const perResumeFormatted =
    totalTimeMs !== undefined && resumeCount > 0
      ? formatDurationMs(totalTimeMs / resumeCount)
      : null;

  const hasSuccess = resumeCount > 0;
  const hasFailures = failedCount !== undefined && failedCount > 0;
  const hasDuplicates = duplicateCount > 0;

  return (
    <div
      className={cn(
        "group relative flex w-full max-w-sm cursor-pointer flex-col gap-3 overflow-hidden rounded-xl border border-border bg-white p-4 pl-5 pr-10 text-left shadow-lg ring-1 ring-black/5 transition-shadow duration-300 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-brand-500 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-brand-400",
        containerClassName
      )}
    >
      <ToastHeader
        failedCount={failedCount}
        hasFailures={hasFailures}
        hasSuccess={hasSuccess}
        jobTitle={jobTitle}
        perItemText={perItemText}
        perResumeFormatted={perResumeFormatted}
        resumeCount={resumeCount}
        subtitleOverride={subtitleOverride}
        titleOverride={titleOverride}
        totalTimeFormatted={totalTimeFormatted}
      />
      {onClose && (
        <span className="absolute top-2 right-2 z-10">
          <IconButton
            label="Close notification"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            size="xs"
            type="button"
          >
            <X className="h-4 w-4" />
          </IconButton>
        </span>
      )}

      {hasSuccess && hasFailures && (
        <MixedFailureSection
          failedCount={failedCount ?? 0}
          onRetryFailed={onRetryFailed}
        />
      )}

      {!hasSuccess && hasFailures && onRetryFailed && (
        <PureFailureSection onRetryFailed={onRetryFailed} />
      )}

      {hasDuplicates && (
        <DuplicateSection
          duplicateCount={duplicateCount}
          duplicateTextOverride={duplicateTextOverride}
        />
      )}

      <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg bg-brand-50 px-3 py-2 transition-colors group-hover:bg-brand-100">
        <span className="wrap-break-word min-w-0 whitespace-normal font-medium text-brand-700 text-sm">
          Click here to view the job →
        </span>
        <ChevronRight
          aria-label="Arrow right"
          className="h-5 w-5 shrink-0 text-brand-500 transition-transform group-hover:translate-x-1"
        />
      </div>
      <OverlayButton
        className="absolute inset-0 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2"
        label={`View job results for ${jobTitle}`}
        onClick={onViewJob}
      />
    </div>
  );
};

const DuplicateSection: React.FC<{
  duplicateCount: number;
  duplicateTextOverride?: string;
}> = ({ duplicateCount, duplicateTextOverride }) => (
  <div className="mt-2 flex min-w-0 items-center rounded-md border border-warning-200 bg-warning-50 p-2">
    <span className="wrap-break-word min-w-0 whitespace-normal font-medium text-warning-700 text-xs">
      {duplicateTextOverride ??
        `⚠️ ${duplicateCount} duplicate resume${duplicateCount === 1 ? "" : "s"} found — already on this job or in this upload`}
    </span>
  </div>
);
