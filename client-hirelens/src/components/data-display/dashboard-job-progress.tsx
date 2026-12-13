import { Briefcase } from "lucide-react";
import { Link } from "react-router-dom";
import { paths } from "@/routes/route-paths";
import type { DashboardJobProgress } from "@/services/dashboard/dashboard-api";
import { RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";
import { DashboardPanel, PanelSkeleton } from "./dashboard-panel";

function percent(part: number, total: number): string {
  return total > 0 ? `${(part / total) * 100}%` : "0%";
}

function ProgressBar({ job }: { job: DashboardJobProgress }) {
  const reviewedOnly = Math.max(
    job.total - job.unreviewed - job.shortlisted,
    0
  );
  return (
    <div
      aria-label={`${job.shortlisted} shortlisted, ${reviewedOnly} reviewed, ${job.unreviewed} not yet reviewed`}
      className="flex h-2 w-full overflow-hidden rounded-full bg-fg-muted/10"
      role="img"
    >
      <span
        className="h-full bg-brand-600"
        style={{ width: percent(job.shortlisted, job.total) }}
      />
      <span
        className="h-full bg-brand-300"
        style={{ width: percent(reviewedOnly, job.total) }}
      />
    </div>
  );
}

export function DashboardJobProgressPanel({
  jobs,
  isLoading,
}: {
  jobs: DashboardJobProgress[];
  isLoading: boolean;
}) {
  return (
    <DashboardPanel
      badge={
        <div className="hidden shrink-0 flex-col items-end gap-1 text-fg-muted text-xs sm:flex">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-600" />
            Shortlisted
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-300" />
            Reviewed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-fg-muted/20" />
            New
          </span>
        </div>
      }
      footerLink={{ to: paths.jobsWithFilter("Active Jobs"), label: "All active jobs" }}
      subtitle="How far along each one is"
      title="Active jobs"
    >
      {isLoading ? <PanelSkeleton /> : null}
      {!isLoading && jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-5 py-10 text-center">
          <Briefcase aria-hidden="true" className="h-8 w-8 text-brand-500" />
          <p className="font-medium text-fg">No active jobs</p>
          <Link
            className="font-medium text-brand-600 text-sm hover:underline"
            to={paths.jdUpload()}
          >
            Post a job to start receiving resumes
          </Link>
        </div>
      ) : null}
      {!isLoading && jobs.length > 0 ? (
        <RevealGroup as="ul" className="divide-y divide-border">
          {jobs.map((job) => (
            <RevealItem as="li" key={job.jobId}>
              <Link
                className="block px-5 py-3.5 transition-colors hover:bg-brand-50/50"
                to={paths.jobDetailPage(job.jobId)}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate font-medium text-fg text-sm">
                    {job.jobTitle}
                    {job.jobCode ? (
                      <span className="ml-2 font-normal text-fg-muted text-xs">
                        {job.jobCode}
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-fg-muted text-xs">
                    {job.total} candidates
                  </span>
                </div>
                <div className="mt-2">
                  <ProgressBar job={job} />
                </div>
                <div className="mt-1.5 flex gap-4 text-xs">
                  <span className="text-fg-muted">
                    <span className="font-semibold text-fg">
                      {job.shortlisted}
                    </span>{" "}
                    shortlisted
                  </span>
                  <span className="text-fg-muted">
                    <span
                      className={
                        job.unreviewed > 0
                          ? "font-semibold text-warning-700"
                          : "font-semibold text-fg"
                      }
                    >
                      {job.unreviewed}
                    </span>{" "}
                    not yet reviewed
                  </span>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      ) : null}
    </DashboardPanel>
  );
}
