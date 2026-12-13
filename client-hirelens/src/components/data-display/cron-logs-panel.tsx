import { CronLogItem } from "@/components/data-display/activity-log";
import { LinkButton } from "@/components/primitives/link-button";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { TextField } from "@/components/primitives/text-field";
import type { CronDashboardQueries } from "./cron-dashboard-panels";

export interface CronScheduleDraft {
  value: string | null;
  onChange: (schedule: string | null) => void;
}

export interface CronExpandedLog {
  id: string | null;
  onChange: (id: string | null) => void;
}

export function CronLogsPanel({
  logsQuery,
  selectedJobId,
  isUpdatingJob,
  scheduleDraft,
  expandedLog,
  onRefreshLogs,
  onUpdateSchedule,
}: {
  logsQuery: CronDashboardQueries["logsQuery"];
  selectedJobId: string | null;
  isUpdatingJob: boolean;
  scheduleDraft: CronScheduleDraft;
  expandedLog: CronExpandedLog;
  onRefreshLogs: (jobId: string) => void;
  onUpdateSchedule: () => Promise<void>;
}) {
  const isLoadingLogs = logsQuery.isPending || logsQuery.isFetching;

  return (
    <div className="w-full rounded-lg bg-white p-4 shadow md:w-1/2">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold text-xl">Logs &amp; Schedule</h2>
        {selectedJobId && (
          <LinkButton
            disabled={isLoadingLogs}
            emphasis="subtle"
            onClick={() => onRefreshLogs(selectedJobId)}
          >
            {isLoadingLogs ? "Refreshing..." : "Refresh logs"}
          </LinkButton>
        )}
      </div>
      {selectedJobId && (
        <div className="mb-3 flex items-center gap-2 text-xs">
          <div className="w-40">
            <TextField
              onChange={(e) => scheduleDraft.onChange(e.target.value)}
              placeholder="Cron schedule (e.g. 0 9 * * *)"
              type="text"
              value={scheduleDraft.value ?? ""}
              variant="compact"
            />
          </div>
          <PrimaryButton
            disabled={isUpdatingJob || !scheduleDraft.value}
            onClick={onUpdateSchedule}
            size="sm"
          >
            {isUpdatingJob ? "Updating..." : "Update schedule"}
          </PrimaryButton>
        </div>
      )}
      <div className="mt-2 max-h-72vh overflow-auto text-sm">
        {!(logsQuery.isPending || logsQuery.isError) &&
          logsQuery.data.length === 0 &&
          !isLoadingLogs && (
            <p className="text-fg-muted text-sm">Select a job to view logs.</p>
          )}
        {!(logsQuery.isPending || logsQuery.isError) &&
          logsQuery.data.map((log) => {
            const isExpanded = expandedLog.id === log._id;
            const hasLogs = Array.isArray(log.logs) && log.logs.length > 0;
            return (
              <CronLogItem
                hasLogs={hasLogs}
                isExpanded={isExpanded}
                key={log._id}
                log={log}
                onToggleExpanded={() =>
                  expandedLog.onChange(isExpanded ? null : log._id)
                }
              />
            );
          })}
      </div>
    </div>
  );
}
