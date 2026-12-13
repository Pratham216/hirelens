import { formatDate } from "@hirelens/shared-utils/date-utils";
import { RecordInspector } from "@/components/data-display/record-inspector";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import type { AdminOrgJob } from "@/types/admin";

export function OrgJobsPanel({
  jobs,
  isLoading,
  recordJobId,
  jobRecord,
  recordLoading,
  onShowRecord,
}: {
  jobs: AdminOrgJob[];
  isLoading: boolean;
  recordJobId: string | null;
  jobRecord: Record<string, unknown> | null;
  recordLoading: boolean;
  onShowRecord: (jobId: string | null) => void;
}) {
  return (
    <div className="mt-4">
      <h3 className="mb-2 font-semibold text-lg">
        Jobs{!isLoading && ` (${jobs.length})`}
      </h3>
      {isLoading && <p className="text-fg-muted text-sm">Loading jobs...</p>}
      {!isLoading && jobs.length === 0 && (
        <p className="text-fg-muted text-sm">No jobs in this organisation.</p>
      )}
      <div className="max-h-72vh overflow-auto text-sm">
        {jobs.map((job) => (
          <div className="mb-2 rounded border border-border p-2" key={job._id}>
            <div className="font-semibold">{job.job_title ?? "(untitled)"}</div>
            <div className="text-fg-muted text-xs">
              {job.status ?? "—"} · {job.applications} applications · posted{" "}
              {formatDate(job.createdAt)}
            </div>
            <div className="text-fg-muted text-xs">
              by {job.added_by_email ?? job.added_by ?? "—"}
            </div>
            <div className="font-mono text-fg-muted text-xs">{job._id}</div>
            <div className="mt-1">
              <FilterChipButton
                active={recordJobId === job._id}
                onClick={() =>
                  onShowRecord(recordJobId === job._id ? null : job._id)
                }
              >
                {recordJobId === job._id ? "Hide full record" : "Full record"}
              </FilterChipButton>
            </div>
            {recordJobId === job._id && (
              <div className="mt-2">
                {recordLoading ? (
                  <p className="text-fg-muted text-xs">Loading record...</p>
                ) : (
                  <RecordInspector record={jobRecord} />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
