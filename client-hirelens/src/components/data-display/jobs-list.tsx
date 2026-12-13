import { cn } from "@hirelens/client-utils/cn";
import { formatDistanceToNow } from "date-fns";
import { Briefcase, ChevronRight, MapPin, Pencil, Users } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";
import type { MappedJob } from "@/types/job";

function postedLabel(job: MappedJob): string {
  const date = job.CreatedAt ? new Date(job.CreatedAt) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return job.PostedOnDate || "";
  }
  return `Posted ${formatDistanceToNow(date, { addSuffix: true })}`;
}

const CTC_PERIODS = ["per month", "per year"];

/** Splits "₹8,00,000-₹15,00,000 per year" into the range and its period. */
function ctcParts(job: MappedJob): { amount: string; period: string } {
  const text = (job.SalaryRange || job.CTC || "").trim();
  if (!text || text === "-" || text.toLowerCase() === "not disclosed") {
    return { amount: "Not disclosed", period: "" };
  }
  const period = CTC_PERIODS.find((p) => text.toLowerCase().endsWith(` ${p}`));
  // Jobs saved without a period fall back to yearly, the job form's default.
  return period
    ? { amount: text.slice(0, -period.length - 1).replace("-", " – "), period }
    : { amount: text.replace("-", " – "), period: "per year" };
}

function StatusPill({ status }: { status: string }) {
  const value = status.toLowerCase();
  const tone =
    value === "active"
      ? "bg-success-50 text-success-700 ring-success-200"
      : "bg-surface-muted text-fg-muted ring-border";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium text-xs capitalize ring-1 ring-inset",
        tone
      )}
    >
      {value === "active" ? (
        <span className="h-1.5 w-1.5 rounded-full bg-success-500" />
      ) : null}
      {status}
    </span>
  );
}


function JobListRow({
  job,
  onOpen,
  onPreview,
}: {
  job: MappedJob;
  onOpen: (jobId: string) => void;
  onPreview: (jobId: string) => void;
}) {
  const jobId = job.JobPreview || job.id;
  const location = job.Location || job.Title.subtitle;
  const ctc = ctcParts(job);


  return (
    <div
      className="group flex cursor-pointer items-center gap-5 rounded-2xl border border-border bg-white px-5 py-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
      onClick={() => onOpen(jobId)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          onOpen(jobId);
        }
      }}
      role="link"
      tabIndex={0}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Briefcase aria-hidden="true" className="h-6 w-6" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <h3 className="truncate font-semibold text-base text-fg group-hover:text-brand-700">
            {job.Title.title}
          </h3>
          <StatusPill status={job.Status || job.Title.status} />
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-fg-muted text-sm">
          {job.JobId ? (
            <span className="rounded-md bg-surface-muted px-1.5 py-0.5 font-medium font-mono text-fg text-xs">
              {job.JobId}
            </span>
          ) : null}
          {location ? (
            <span className="flex items-center gap-1">
              <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
              {location}
            </span>
          ) : null}
          <span>{postedLabel(job)}</span>
        </div>
      </div>

      <div className="hidden w-28 shrink-0 text-center md:block">
        <div className="flex items-center justify-center gap-1.5 font-semibold text-fg text-xl">
          <Users aria-hidden="true" className="h-4 w-4 text-fg-muted" />
          {job.Candidates}
        </div>
        <div className="text-fg-muted text-xs">candidates</div>
      </div>

      <div className="hidden w-48 shrink-0 text-right lg:block">
        <div className="whitespace-nowrap font-semibold text-fg text-sm">
          {ctc.amount}
        </div>
        <div className="text-fg-muted text-xs">
          {ctc.period ? `CTC ${ctc.period}` : "CTC"}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-3 font-semibold text-brand-700 text-sm hover:border-brand-400 hover:bg-brand-100"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(jobId);
          }}
          type="button"
        >
          <Pencil aria-hidden="true" className="h-4 w-4" />
          Edit job
        </button>
        <ChevronRight
          aria-hidden="true"
          className="ml-1 h-5 w-5 text-fg-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600"
        />
      </div>
    </div>
  );
}

export function JobsList({
  jobs,
  onOpen,
  onPreview,
}: {
  jobs: MappedJob[];
  onOpen: (jobId: string) => void;
  onPreview: (jobId: string) => void;
}) {
  return (
    <RevealGroup className="flex flex-col gap-3">
      {jobs.map((job) => (
        <RevealItem key={job.id}>
          <JobListRow job={job} onOpen={onOpen} onPreview={onPreview} />
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
