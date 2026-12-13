import { LinkButton } from "@/components/primitives/link-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";

export function AdminDriftSection({
  drift,
  isLoading,
  onClose,
  onJumpToOrg,
}: {
  drift: {
    jobs: Record<string, unknown>[];
    applications: Record<string, unknown>[];
  } | null;
  isLoading: boolean;
  onClose: () => void;
  onJumpToOrg: (orgId: string) => void;
}) {
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold text-xl">Ownership drift</h2>
        <SecondaryButton onClick={onClose}>Back to orgs</SecondaryButton>
      </div>
      {isLoading && <p className="text-fg-muted text-sm">Loading...</p>}
      {drift && (
        <div className="flex flex-col gap-4 text-sm">
          <div>
            <h3 className="mb-1 font-semibold text-lg">
              Jobs whose org disagrees with owner ({drift.jobs.length})
            </h3>
            {drift.jobs.length === 0 && (
              <p className="text-fg-muted text-xs">None. All jobs match.</p>
            )}
            <div className="max-h-72vh overflow-auto">
              {drift.jobs.slice(0, 50).map((row) => (
                <div
                  className="mb-1 rounded border border-border p-2"
                  key={String(row._id)}
                >
                  <div className="font-semibold">
                    {(row.job_title as string) ?? "(untitled)"}
                  </div>
                  <div className="text-fg-muted text-xs">
                    job org: {(row.organisationName as string) ?? "—"} → owner
                    org: {(row.ownerOrganisationName as string) ?? "—"}
                  </div>
                  <div className="font-mono text-fg-muted text-xs">
                    {String(row._id)}
                  </div>
                  <LinkButton
                    onClick={() => onJumpToOrg(String(row.organisationId))}
                  >
                    Open job org
                  </LinkButton>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-1 font-semibold text-lg">
              Applications whose org disagrees with job (
              {drift.applications.length})
            </h3>
            {drift.applications.length === 0 && (
              <p className="text-fg-muted text-xs">None. All match.</p>
            )}
            <div className="max-h-72vh overflow-auto">
              {drift.applications.slice(0, 50).map((row) => (
                <div
                  className="mb-1 rounded border border-border p-2"
                  key={String(row._id)}
                >
                  <div className="font-semibold">
                    {(row.job_title as string) ?? String(row.jobId)}
                  </div>
                  <div className="text-fg-muted text-xs">
                    app org: {(row.organisationName as string) ?? "—"} → job
                    org: {(row.jobOrganisationName as string) ?? "—"}
                  </div>
                  <div className="font-mono text-fg-muted text-xs">
                    {String(row._id)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
