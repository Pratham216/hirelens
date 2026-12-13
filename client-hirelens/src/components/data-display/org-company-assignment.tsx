import { useState } from "react";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { SelectField } from "@/components/primitives/select-field";
import type { AdminOrgDetail, AdminOrgJob, AdminOrgUser } from "@/types/admin";
import { companyAssignmentImpact } from "@/utils/company-assignment-impact";

export function OrgCompanyAssignment({
  org,
  jobs,
  clients,
  profiles,
  loading,
  onAssign,
}: {
  org: AdminOrgDetail;
  jobs: AdminOrgJob[];
  clients: AdminOrgUser[];
  profiles: { id: string; name: string }[];
  loading: boolean;
  onAssign: (input: {
    orgId: string;
    kind: "job" | "client";
    recordId: string;
    profileId: string;
    expectedProfileId: string | null;
  }) => Promise<unknown>;
}) {
  const [kind, setKind] = useState<"job" | "client">("job");
  const [recordId, setRecordId] = useState("");
  const [profileId, setProfileId] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const selectedJob = jobs.find(
    (job) => kind === "job" && job._id === recordId
  );
  const selectedClient = clients.find(
    (client) =>
      kind === "client" &&
      client._id === recordId &&
      client.organisationId === org._id
  );
  const currentId =
    selectedJob?.organizationProfileId ??
    selectedClient?.clientProfileId ??
    null;
  const target = profiles.find((profile) => profile.id === profileId);
  const currentName =
    profiles.find((profile) => profile.id === currentId)?.name ||
    selectedJob?.organizationProfileName ||
    selectedClient?.clientProfileName ||
    "Unassigned";
  const impacted = companyAssignmentImpact({
    clients,
    jobs,
    selectedJob,
    selectedClient,
    profileId,
    organisationName: org.organization_name,
  });
  return (
    <div className="mt-3 flex flex-col gap-2">
      <h4 className="font-semibold">Change company assignment</h4>
      <SelectField
        aria-label="Record type"
        onChange={(event) => {
          setKind(event.target.value as "job" | "client");
          setRecordId("");
        }}
        value={kind}
      >
        <option value="job">Job</option>
        <option value="client">Client</option>
      </SelectField>
      <SelectField
        aria-label="Record"
        onChange={(event) => setRecordId(event.target.value)}
        value={recordId}
      >
        <option value="">Select {kind}</option>
        {kind === "job"
          ? jobs.map((job) => (
              <option key={job._id} value={job._id}>
                {job.job_title || job._id}
              </option>
            ))
          : clients
              .filter((client) => client.organisationId === org._id)
              .map((client) => (
                <option key={client._id} value={client._id}>
                  {client.email || client.userId}
                </option>
              ))}
      </SelectField>
      <SelectField
        aria-label="Company"
        onChange={(event) => setProfileId(event.target.value)}
        value={profileId}
      >
        <option value="">Select company</option>
        {profiles
          .filter((profile) => profile.id)
          .map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.name}
            </option>
          ))}
      </SelectField>
      {recordId && target && (
        <div>
          <p>
            Change {selectedJob?.job_title || selectedClient?.email || recordId}{" "}
            from {currentName} to {target.name}.
          </p>
          <p>
            {kind === "job"
              ? "Clients whose access may change"
              : "Jobs whose access may change"}
            : {impacted.join(", ") || "None in this list"}.
          </p>
          {kind === "client" && jobs.length < org.jobs && (
            <p>
              The job list is incomplete, so this is not a complete access
              preview.
            </p>
          )}
        </div>
      )}
      {selectedClient?.clientOrganisationIds?.some((id) => id !== org._id) && (
        <p>
          This client has access to other organisations. Assignment is disabled
          until those jobs can be included in the preview.
        </p>
      )}
      <FilterChipButton
        disabled={
          !((selectedJob || selectedClient) && target) ||
          saving ||
          loading ||
          (kind === "client" && jobs.length < org.jobs) ||
          Boolean(
            selectedClient?.clientOrganisationIds?.some((id) => id !== org._id)
          )
        }
        onClick={async () => {
          if (!target) {
            return;
          }
          setSaving(true);
          setNotice("");
          try {
            await onAssign({
              orgId: org._id,
              kind,
              recordId,
              profileId: target.id,
              expectedProfileId: currentId,
            });
            setRecordId("");
            setProfileId("");
          } catch {
            setNotice(
              "Assignment failed. Refresh the organisation and try again."
            );
          } finally {
            setSaving(false);
          }
        }}
        type="button"
      >
        {saving ? "Saving…" : "Confirm assignment"}
      </FilterChipButton>
      {notice && <p role="alert">{notice}</p>}
    </div>
  );
}
