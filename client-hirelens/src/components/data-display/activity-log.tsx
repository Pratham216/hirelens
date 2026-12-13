import { cn } from "@hirelens/client-utils/cn";
import { formatDate } from "@hirelens/shared-utils/date-utils";
import type React from "react";
import { OptionCardButton } from "@/components/primitives/option-card-button";
import type { CronJobLog } from "@/types/admin";

interface CronLogItemProps {
  log: CronJobLog;
  isExpanded: boolean;
  hasLogs: boolean;
  onToggleExpanded: () => void;
}

const STATUS_LABEL: Record<CronJobLog["status"], string> = {
  running: "Running",
  success: "Success",
  failed: "Failed",
};

export const CronLogItem: React.FC<CronLogItemProps> = ({
  log,
  isExpanded,
  hasLogs,
  onToggleExpanded,
}) => {
  const started = new Date(log.startedAt);
  const finished = log.finishedAt ? new Date(log.finishedAt) : null;
  const durationMs =
    log.durationMs ??
    (finished ? finished.getTime() - started.getTime() : undefined);
  const durationSeconds =
    durationMs == null ? null : Math.round(durationMs / 1000);
  let statusClasses = "bg-warning-100 text-warning-700 ring-1 ring-warning-200";
  if (log.status === "success") {
    statusClasses =
      "bg-success-500/10 text-success-600 ring-1 ring-success-500";
  } else if (log.status === "failed") {
    statusClasses = "bg-danger-500/10 text-danger-600 ring-1 ring-danger-500";
  }

  return (
    <div className="mb-2 rounded border border-border p-2">
      <OptionCardButton
        className="flex w-full cursor-pointer items-center justify-between text-left"
        onClick={onToggleExpanded}
        type="button"
      >
        <div className="flex flex-col text-fg-muted text-xs">
          <span>{formatDate(started)}</span>
          <span>Start: {started.toLocaleTimeString()}</span>
          {finished && <span>End: {finished.toLocaleTimeString()}</span>}
          {durationSeconds != null && <span>Duration: {durationSeconds}s</span>}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 font-medium text-xs",
            statusClasses
          )}
        >
          {STATUS_LABEL[log.status]}
        </span>
      </OptionCardButton>
      {log.errorMessage && (
        <div className="mt-1 text-danger-600 text-xs">{log.errorMessage}</div>
      )}
      {isExpanded && (
        <div className="mt-2 space-y-2 text-xs">
          {hasLogs && (
            <pre className="max-h-60 overflow-auto whitespace-pre-wrap rounded bg-surface-muted p-2 text-fg text-xs">
              {log.logs.join("")}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
