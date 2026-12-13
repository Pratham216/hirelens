import { cn } from "@hirelens/client-utils/cn";
import { OverlayButton } from "@/components/primitives/overlay-button";
import type { MappedJob } from "@/types/job";
import { parseLocationList } from "@/utils/format/location";
import { getStatusStamp } from "@/utils/format/stage";

export interface ClientJobCardProps {
  job: MappedJob;
  onOpen: (jobPreview: string) => void;
}

export function ClientJobCard({ job, onOpen }: ClientJobCardProps) {
  const jobTitle = job.Title.title;
  const companyInitial = (job.Company || "?").charAt(0).toUpperCase();
  const locations = parseLocationList(job.Location);
  const mustHaveSkills = job.MustHaveSkills || [];
  const importantSkills = job.ImportantSkills || [];
  const statusStamp = getStatusStamp(job.Status);
  const candidateLabel = job.Candidates === 1 ? "Candidate" : "Candidates";

  return (
    <div className="relative flex w-full min-w-0 cursor-pointer flex-col rounded-xl border border-border bg-white px-5 pt-5 pb-6 text-left shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <h3 className="line-clamp-2 font-semibold text-fg text-lg leading-snug">
              {jobTitle}
            </h3>
            {statusStamp ? (
              <span
                className={cn(
                  "mt-0.5 ml-1 shrink-0 rounded-sm border-2 px-2 py-1 font-semibold text-xs leading-none tracking-wide opacity-90",
                  statusStamp.className
                )}
                title={`Job status ${statusStamp.label}`}
              >
                {statusStamp.label}
              </span>
            ) : null}
          </div>
          <div className="mt-0.5 flex items-center gap-3">
            <p className="font-semibold text-fg-muted text-sm">{job.JobId}</p>
          </div>
          {job.Experience && (
            <p className="mt-1 text-sm">
              <span className="font-semibold text-fg-muted">Experience:</span>{" "}
              <span className="text-brand-500">{job.Experience}</span>
            </p>
          )}
          {locations.length > 0 && (
            <p className="mt-1 text-sm">
              <span className="font-semibold text-fg-muted">
                Job locations :
              </span>{" "}
              <span className="text-brand-500">{locations.join(", ")}</span>
            </p>
          )}
        </div>
        {job.CompanyLogo ? (
          <img
            alt={`${job.Company} logo`}
            className="h-12 w-12 shrink-0 rounded-xl border border-border object-contain"
            height={48}
            src={job.CompanyLogo}
            width={48}
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 font-bold text-brand-500 text-xl">
            {companyInitial}
          </div>
        )}
      </div>

      <div className="mt-3 w-full min-w-0">
        <p className="mb-2 font-semibold text-fg text-sm">Must Have Skills</p>
        {mustHaveSkills.length > 0 ? (
          <div className="flex w-full min-w-0 flex-row flex-wrap gap-2">
            {mustHaveSkills.map((skill) => (
              <span
                className="inline-block max-w-full break-words rounded-lg border border-success-500 bg-success-500/10 px-2.5 py-1.5 font-medium text-success-600 text-xs leading-snug"
                key={`must-${skill}`}
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-fg-muted text-sm">No must have skills</p>
        )}
      </div>

      <div className="mt-3 w-full min-w-0">
        <p className="mb-2 font-semibold text-fg text-sm">Important Skills</p>
        {importantSkills.length > 0 ? (
          <div className="flex w-full min-w-0 flex-row flex-wrap gap-2">
            {importantSkills.map((skill) => (
              <span
                className="inline-block max-w-full break-words rounded-lg border border-brand-500 bg-brand-500/10 px-2.5 py-1.5 font-medium text-brand-500 text-xs leading-snug"
                key={`important-${skill}`}
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-fg-muted text-sm">No important skills</p>
        )}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-border border-t pt-4 pb-1">
          <div className="flex min-w-0 items-center gap-2">
            {job.JobTypes && (
              <span className="truncate font-semibold text-fg-muted text-sm">
                {job.JobTypes}
              </span>
            )}
          </div>
          <span className="shrink-0 font-semibold text-brand-500 text-sm">
            {job.Candidates} {candidateLabel}
          </span>
        </div>
      </div>
      <OverlayButton
        className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2"
        label={`Open preview for ${jobTitle}`}
        onClick={() => onOpen(job.JobPreview)}
      />
    </div>
  );
}
