import { OrgCompanyAssignment } from "@/components/data-display/org-company-assignment";
import { OrgCompanyCard } from "@/components/data-display/org-company-card";
import type { AdminOrgDetail, AdminOrgJob, AdminOrgUser } from "@/types/admin";
import { readCompanyProfile } from "@/utils/format/company-portal";

export function OrgCompaniesPanel({
  token,
  org,
  users,
  jobs,
  loading,
  onAssign,
}: {
  token: string | null;
  org: AdminOrgDetail;
  users: AdminOrgUser[];
  jobs: AdminOrgJob[];
  loading: boolean;
  onAssign: (input: {
    orgId: string;
    kind: "job" | "client";
    recordId: string;
    profileId: string;
    expectedProfileId: string | null;
  }) => Promise<unknown>;
}) {
  const profiles = (org.organizationProfiles ?? []).map(readCompanyProfile);
  const ids = new Set(profiles.map((profile) => profile.id).filter(Boolean));
  const clients = users.filter((user) => user.role === "client");
  const unassignedJobs = jobs.filter(
    (job) => !(job.organizationProfileId && ids.has(job.organizationProfileId))
  );
  const unassignedClients = clients.filter(
    (user) => !(user.clientProfileId && ids.has(user.clientProfileId))
  );
  return (
    <section className="mt-4">
      <h3 className="mb-2 font-semibold text-lg">Client companies</h3>
      {loading && <p>Loading company links…</p>}
      {jobs.length < org.jobs && (
        <p>
          Showing {jobs.length} of {org.jobs} jobs; company links below are
          incomplete.
        </p>
      )}
      <p className="mb-2 text-fg-muted text-xs">
        {profiles.length} client companies. Logins use{" "}
        {"<org slug>@<company domain>"}; default passwords use{" "}
        {"<company slug>@<org slug>"}.
      </p>
      {profiles.map((profile, index) => (
        <OrgCompanyCard
          clients={
            clients
              .filter(
                (user) => profile.id && user.clientProfileId === profile.id
              )
              .map((user) => user.email || user.userId)
              .join(", ") || "None"
          }
          jobs={
            jobs
              .filter(
                (job) => profile.id && job.organizationProfileId === profile.id
              )
              .map((job) => job.job_title || job._id)
              .join(", ") || "None"
          }
          key={profile.id || `missing-${index}`}
          orgId={org._id}
          orgSlug={org.slug}
          profile={profile}
          token={token}
        />
      ))}
      <p>
        Jobs without a valid company ID:{" "}
        {unassignedJobs
          .map(
            (job) =>
              `${job.job_title || job._id} (${job.organizationProfileName || "no saved name"})`
          )
          .join(", ") || "None"}
      </p>
      <p>
        Clients without a valid company ID:{" "}
        {unassignedClients
          .map(
            (user) =>
              `${user.email || user.userId} (${user.clientProfileName || "no saved name"})`
          )
          .join(", ") || "None"}
      </p>
      <OrgCompanyAssignment
        clients={clients}
        jobs={jobs}
        loading={loading}
        onAssign={onAssign}
        org={org}
        profiles={profiles}
      />
    </section>
  );
}
