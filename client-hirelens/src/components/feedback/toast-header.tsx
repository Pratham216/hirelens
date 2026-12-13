import { cn } from "@hirelens/client-utils/cn";
import { Check, X } from "lucide-react";
import type React from "react";
import {
  getToastHeaderTheme,
  getToastHeaderTitle,
} from "@/utils/error/messages";

function ToastHeaderIcon({
  hasSuccess,
  hasFailures,
}: {
  hasSuccess: boolean;
  hasFailures: boolean;
}) {
  const isPureFailure = !hasSuccess && hasFailures;
  if (isPureFailure) {
    return <X className="h-6 w-6" />;
  }

  return <Check aria-label="Success" className="h-6 w-6" strokeWidth={3} />;
}

export const ToastHeader: React.FC<{
  hasSuccess: boolean;
  hasFailures: boolean;
  resumeCount: number;
  failedCount?: number;
  jobTitle: string;
  totalTimeFormatted: string | null;
  perResumeFormatted: string | null;
  titleOverride?: string;
  subtitleOverride?: React.ReactNode;
  perItemText?: string;
}> = ({
  hasSuccess,
  hasFailures,
  resumeCount,
  failedCount,
  jobTitle,
  totalTimeFormatted,
  perResumeFormatted,
  titleOverride,
  subtitleOverride,
  perItemText,
}) => {
  const theme = getToastHeaderTheme(hasSuccess, hasFailures);
  const title = getToastHeaderTitle({
    failedCount,
    hasFailures,
    hasSuccess,
    resumeCount,
    titleOverride,
  });

  return (
    <div className="flex items-start gap-3">
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-md",
          theme.iconBgClass
        )}
      >
        <ToastHeaderIcon hasFailures={hasFailures} hasSuccess={hasSuccess} />
      </div>

      <div className="min-w-0 flex-1 overflow-hidden">
        <div
          className={cn(
            "wrap-break-word whitespace-normal font-semibold text-base",
            theme.titleTextClass
          )}
        >
          {title}
        </div>
        {subtitleOverride ? (
          <div className="wrap-break-word whitespace-normal text-brand-500 text-sm">
            {subtitleOverride}
          </div>
        ) : (
          <div className="wrap-break-word whitespace-normal text-brand-500 text-sm">
            Job: &quot;{jobTitle}&quot;
          </div>
        )}
        {totalTimeFormatted && perResumeFormatted && hasSuccess && (
          <div className="wrap-break-word mt-0.5 whitespace-normal text-brand-500 text-sm">
            Total: {totalTimeFormatted}
            {resumeCount > 0 && (
              <>
                {" "}
                · ~{perResumeFormatted} {perItemText ?? "per resume"}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
