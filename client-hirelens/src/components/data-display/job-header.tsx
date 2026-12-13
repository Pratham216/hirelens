import { cn } from "@hirelens/client-utils/cn";
import {
  Building2,
  CalendarDays,
  Eye,
  Files,
  MapPin,
  Users,
} from "lucide-react";
import type React from "react";
import { useJobHeaderActions } from "@/hooks/flow/use-job-header-actions";
import type { JobDetails } from "@/types/job";
import {
  formatLocationList,
  resolveJobLocation,
} from "@/utils/format/location";
import { getJobTitle } from "@/utils/validate/fields";
import { JobDeleteAction } from "./job-delete-action";
import { JobHeaderStatusActions } from "./job-header-status-actions";
import { JobHeaderTransferBadges } from "./job-header-transfer-badges";

interface JobHeaderProps {
  jobDetails: JobDetails | null;
  overallCandidateCount: number;
  handleJobStatusChange: (newStatus: string) => Promise<void>;
  jobId: string;
  isDrawerOpen?: boolean;
  isClient?: boolean;
}

const JobHeader: React.FC<JobHeaderProps> = ({
  jobDetails,
  overallCandidateCount,
  handleJobStatusChange,
  jobId,
  isDrawerOpen = false,
  isClient = false,
}) => {
  const { organizationName, handleDuplicateJob } = useJobHeaderActions({
    jobId,
    jobDetails,
  });

  const status = jobDetails?.status ?? "";
  const statusPill = STATUS_PILL[status];
  const rawCode = (jobDetails as { job_code?: unknown } | null)?.job_code;
  const jobCode = typeof rawCode === "string" ? rawCode : "";
  const location = jobDetails
    ? formatLocationList(resolveJobLocation(jobDetails))
    : "";

  return (
    <section className="mt-2 rounded-2xl border border-border bg-white p-5 shadow-2xs md:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {statusPill ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold text-xs",
                  statusPill.className
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", statusPill.dot)} />
                {statusPill.label}
              </span>
            ) : null}
            {jobCode ? (
              <span className="rounded-full bg-surface-muted px-2.5 py-0.5 font-medium text-fg-muted text-xs">
                {jobCode}
              </span>
            ) : null}
          </div>
          <h1 className="wrap-break-word mt-2 font-bold text-2xl text-fg tracking-tight">
            {getJobTitle(jobDetails)}
          </h1>
          {jobDetails ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-fg-muted text-sm">
              {organizationName ? (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 aria-hidden="true" className="h-4 w-4 text-brand-600" />
                  {organizationName}
                </span>
              ) : null}
              {jobDetails.jobHeaderDateDisplay ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays aria-hidden="true" className="h-4 w-4 text-brand-600" />
                  Posted {jobDetails.jobHeaderDateDisplay}
                </span>
              ) : null}
              {location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin aria-hidden="true" className="h-4 w-4 text-brand-600" />
                  {location}
                </span>
              ) : null}
            </div>
          ) : null}
          <JobHeaderTransferBadges isClient={isClient} jobDetails={jobDetails} />
        </div>

        <div className="flex shrink-0 flex-col gap-4 lg:items-end">
          {!isClient && jobDetails ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3.5 py-2 font-medium text-fg text-sm hover:bg-surface-muted"
                onClick={handleDuplicateJob}
                type="button"
              >
                <Files aria-hidden="true" className="h-4 w-4" />
                Duplicate
              </button>
              <JobHeaderStatusActions
                handleJobStatusChange={handleJobStatusChange}
                isDrawerOpen={isDrawerOpen}
                jobDetails={jobDetails}
              />
              <JobDeleteAction
                jobId={jobDetails._id}
                jobTitle={
                  jobDetails.title || jobDetails.jobTitle || jobDetails.job_title
                }
              />
            </div>
          ) : null}
          {!isClient ? (
            <div className="flex gap-3">
              <HeaderStat
                Icon={Eye}
                label="Views"
                value={jobDetails?.viewCount ?? 0}
              />
              <HeaderStat
                Icon={Users}
                label="Candidates"
                value={overallCandidateCount}
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

const STATUS_PILL: Record<string, { label: string; className: string; dot: string }> = {
  active: { label: "Active", className: "bg-success-50 text-success-700", dot: "bg-success-500" },
  closed: { label: "Closed", className: "bg-danger-50 text-danger-700", dot: "bg-danger-500" },
};

function HeaderStat({
  Icon,
  label,
  value,
}: {
  Icon: typeof Eye;
  label: string;
  value: number;
}) {
  return (
    <div className="flex min-w-28 items-center gap-3 rounded-xl bg-surface-muted/70 px-4 py-2.5">
      <Icon aria-hidden="true" className="h-4 w-4 text-brand-600" />
      <div>
        <p className="font-bold text-fg text-lg leading-none">{value}</p>
        <p className="mt-1 text-fg-muted text-xs">{label}</p>
      </div>
    </div>
  );
}

export { JobHeader };
