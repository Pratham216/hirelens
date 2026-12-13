import type { AdminOrgJob, AdminOrgUser } from "../types/admin";

function hasAccess(
  client: AdminOrgUser,
  job: AdminOrgJob,
  organisationName: string | null
) {
  if (client.clientProfileId || job.organizationProfileId) {
    return Boolean(
      client.clientProfileId &&
        client.clientProfileId === job.organizationProfileId
    );
  }
  const clientName = client.clientProfileName?.trim();
  const jobName =
    job.organizationProfileName?.trim() || organisationName?.trim();
  return Boolean(clientName && clientName === jobName);
}

export function companyAssignmentImpact(input: {
  clients: AdminOrgUser[];
  jobs: AdminOrgJob[];
  selectedJob?: AdminOrgJob;
  selectedClient?: AdminOrgUser;
  profileId: string;
  organisationName: string | null;
}): string[] {
  const {
    clients,
    jobs,
    selectedJob,
    selectedClient,
    profileId,
    organisationName,
  } = input;
  if (selectedJob) {
    const updated = { ...selectedJob, organizationProfileId: profileId };
    return clients
      .filter(
        (client) =>
          hasAccess(client, selectedJob, organisationName) !==
          hasAccess(client, updated, organisationName)
      )
      .map((client) => client.email || client.userId);
  }
  if (selectedClient) {
    const updated = { ...selectedClient, clientProfileId: profileId };
    return jobs
      .filter(
        (job) =>
          hasAccess(selectedClient, job, organisationName) !==
          hasAccess(updated, job, organisationName)
      )
      .map((job) => job.job_title || job._id);
  }
  return [];
}
