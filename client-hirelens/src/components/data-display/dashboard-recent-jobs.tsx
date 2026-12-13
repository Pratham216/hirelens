import { formatDistanceToNow } from "date-fns";
import { Briefcase, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/route-paths";
import type { MappedJob } from "@/types/job";
import { RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";
import { DashboardPanel, PanelSkeleton } from "./dashboard-panel";

function postedLabel(job: MappedJob): string {
  const date = job.CreatedAt ? new Date(job.CreatedAt) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return job.PostedOnDate || "";
  }
  return `Posted ${formatDistanceToNow(date, { addSuffix: true })}`;
}

function StatusPill({ status }: { status: string }) {
  const isActive = status.toLowerCase() === "active";
  return (
    <span
      className={
        isActive
          ? "rounded-full bg-success-50 px-2 py-0.5 font-medium text-success-700 text-xs capitalize"
          : "rounded-full bg-surface-muted px-2 py-0.5 font-medium text-fg-muted text-xs capitalize"
      }
    >
      {status}
    </span>
  );
}

export function DashboardRecentJobs({
  jobs,
  isLoading,
}: {
  jobs: MappedJob[];
  isLoading: boolean;
}) {
  return (
    <DashboardPanel
      footerLink={{ to: paths.jobs(), label: "View all jobs" }}
      subtitle="Your latest postings"
      title="Recent jobs"
    >
      {isLoading ? <PanelSkeleton /> : null}
      {!isLoading && jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-5 py-10 text-center">
          <Briefcase aria-hidden="true" className="h-8 w-8 text-brand-500" />
          <p className="font-medium text-fg">No jobs yet</p>
          <Link
            className="font-medium text-brand-600 text-sm hover:underline"
            to={paths.jdUpload()}
          >
            Post your first job
          </Link>
        </div>
      ) : null}
      {!isLoading && jobs.length > 0 ? (
        <RevealGroup as="ul" className="divide-y divide-border">
          {jobs.map((job) => (
            <RevealItem as="li" key={job.id}>
              <Link
                className="block px-5 py-3.5 transition-colors hover:bg-brand-50/50"
                to={paths.jobDetailPage(job.id)}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate font-medium text-fg text-sm">
                    {job.Title.title}
                  </span>
                  <StatusPill status={job.Status} />
                </div>
                <div className="mt-1 truncate text-fg-muted text-xs">
                  {[job.JobId, job.Location].filter(Boolean).join(" · ")}
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-3 text-fg-muted text-xs">
                  <span className="flex items-center gap-1.5">
                    <Users aria-hidden="true" className="h-3.5 w-3.5" />
                    <span className="font-semibold text-fg">
                      {job.Candidates}
                    </span>{" "}
                    candidates
                  </span>
                  <span>{postedLabel(job)}</span>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      ) : null}
    </DashboardPanel>
  );
}
