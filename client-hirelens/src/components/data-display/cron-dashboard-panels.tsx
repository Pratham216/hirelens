import { cn } from "@hirelens/client-utils/cn";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { LinkButton } from "@/components/primitives/link-button";
import type { useCronDashboard } from "@/hooks/flow/use-cron-dashboard";
import type { CronJob } from "@/types/admin";

export type CronDashboardQueries = ReturnType<typeof useCronDashboard>;

export function CronJobsPanel({
  jobsQuery,
  selectedJobId,
  isUpdatingJob,
  triggeringJobId,
  onRefresh,
  onSelect,
  onUpdateStatus,
  onTrigger,
}: {
  jobsQuery: CronDashboardQueries["jobsQuery"];
  selectedJobId: string | null;
  isUpdatingJob: boolean;
  triggeringJobId: string | null;
  onRefresh: () => void;
  onSelect: (jobId: string) => void;
  onUpdateStatus: (job: CronJob) => Promise<void>;
  onTrigger: (jobId: string) => Promise<void>;
}) {
  const isLoadingJobs = jobsQuery.isPending || jobsQuery.isFetching;
  const showList = !(jobsQuery.isPending || jobsQuery.isError);

  return (
    <div className="min-h-55 w-full rounded-lg bg-white p-4 shadow md:w-1/2">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold text-xl">Jobs</h2>
        <LinkButton disabled={isLoadingJobs} onClick={onRefresh}>
          {isLoadingJobs ? "Refreshing..." : "Refresh"}
        </LinkButton>
      </div>
      <div className="mt-2 max-h-72vh overflow-auto text-sm">
        {showList && !isLoadingJobs && jobsQuery.data.length === 0 && (
          <p className="text-fg-muted text-sm">No cron jobs found.</p>
        )}
        {showList &&
          jobsQuery.data.map((job) => (
            <div
              className={cn(
                "mb-2 w-full rounded border p-2 text-left",
                selectedJobId === job._id ? "border-brand-500" : "border-border"
              )}
              key={job._id}
            >
              <div className="flex items-center justify-between">
                <div>
                  <LinkButton onClick={() => onSelect(job._id)}>
                    <span className="font-semibold">{job.name}</span>
                  </LinkButton>
                  <div className="text-fg-muted text-xs">{job.description}</div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs",
                    job.status === "active"
                      ? "bg-success-500/10 text-success-600"
                      : "bg-surface-muted text-fg"
                  )}
                >
                  {job.status}
                </span>
              </div>
              <div className="mt-1 text-fg-muted text-xs">
                <div>Schedule: {job.schedule}</div>
                <div>
                  Last run:{" "}
                  {job.lastRun ? new Date(job.lastRun).toLocaleString() : "—"}
                </div>
                <div>
                  Next:{" "}
                  {job.nextRun ? new Date(job.nextRun).toLocaleString() : "—"}
                </div>
              </div>
              <div className="mt-2 flex gap-2 text-xs">
                <FilterChipButton
                  active={job.status !== "active"}
                  disabled={isUpdatingJob}
                  onClick={() => onUpdateStatus(job)}
                >
                  {job.status === "active" ? "Pause" : "Activate"}
                </FilterChipButton>
                <FilterChipButton
                  active={triggeringJobId === job._id}
                  disabled={Boolean(triggeringJobId)}
                  onClick={() => onTrigger(job._id)}
                >
                  {triggeringJobId === job._id
                    ? "Triggering..."
                    : "Trigger now"}
                </FilterChipButton>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
