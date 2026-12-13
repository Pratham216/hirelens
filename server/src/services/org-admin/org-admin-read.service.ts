import {
  countApplicationsByJobIdsGrouped,
  countApplicationsByOrgId,
  countJobsByOrgId,
  countOrganisationDependencies,
  countUsersByOrgId,
  findAdminClientsWithOrgAccess,
  findAdminOrganisations,
  findAdminOrgById,
  findAdminUserEmailsByIds,
  findAdminUsersByOrg,
  findJobsByOrgId,
} from "@queries/org-admin.queries";

export async function listOrganisations(search?: string, limit = 100) {
  const rows = await findAdminOrganisations(search, Math.min(limit, 200));
  return Promise.all(
    rows.map(async (org) => {
      const [users, jobs, applications] = await Promise.all([
        countUsersByOrgId(org._id),
        countJobsByOrgId(org._id),
        countApplicationsByOrgId(org._id),
      ]);
      return {
        _id: String(org._id),
        organization_name:
          (org as { organization_name?: string }).organization_name ?? null,
        slug: (org as { slug?: string }).slug ?? null,
        website: (org as { website?: string }).website ?? null,
        createdAt: (org as { createdAt?: Date }).createdAt ?? null,
        users,
        jobs,
        applications,
      };
    })
  );
}

export async function getOrganisationDetail(id: string) {
  const org = await findAdminOrgById(id);
  if (!org) {
    return null;
  }
  const [users, jobs, applications, dependencies] = await Promise.all([
    countUsersByOrgId(id),
    countJobsByOrgId(id),
    countApplicationsByOrgId(id),
    countOrganisationDependencies(id),
  ]);
  return {
    ...org,
    _id: String(org._id),
    users,
    jobs,
    applications,
    dependencies,
  };
}

export async function listOrganisationUsers(
  id: string,
  includeClients: boolean
) {
  const hrs = await findAdminUsersByOrg(id, includeClients);
  const emails = await findAdminUserEmailsByIds(
    hrs.map((hr) => hr.userId).filter(Boolean)
  );
  const accountByUserId = new Map(
    emails.map((row) => [
      String(row._id),
      row as { email: string; is_verified?: boolean; createdAt?: Date },
    ])
  );
  return hrs.map((hr) => {
    const account = accountByUserId.get(String(hr.userId));
    return {
      _id: String(hr._id),
      userId: String(hr.userId),
      email: account?.email ?? null,
      is_verified: account?.is_verified ?? null,
      createdAt: account?.createdAt ?? null,
      firstName: hr.firstName,
      lastName: hr.lastName,
      role: hr.role,
      clientProfileId: hr.clientProfileId ?? null,
      clientProfileName: hr.clientProfileName ?? null,
      clientProfileIndex: hr.clientProfileIndex ?? null,
    };
  });
}

export async function listOrganisationClientsWithAccess(id: string) {
  const hrs = await findAdminClientsWithOrgAccess(id);
  const emails = await findAdminUserEmailsByIds(
    hrs.map((hr) => hr.userId).filter(Boolean)
  );
  const emailById = new Map(emails.map((row) => [String(row._id), row.email]));
  return hrs.map((hr) => ({
    _id: String(hr._id),
    userId: String(hr.userId),
    email: emailById.get(String(hr.userId)) ?? null,
    firstName: hr.firstName,
    lastName: hr.lastName,
    role: hr.role,
    clientProfileId: hr.clientProfileId ?? null,
    clientProfileName: hr.clientProfileName ?? null,
    clientProfileIndex: hr.clientProfileIndex ?? null,
    organisationId: hr.organisationId ? String(hr.organisationId) : null,
    clientOrganisationIds: (hr.clientOrganisationIds ?? []).map(String),
  }));
}

export async function listOrganisationJobs(
  id: string,
  limit = 200,
  offset = 0
) {
  const jobs = await findJobsByOrgId(id, Math.min(limit, 200), offset);
  const counts = await countApplicationsByJobIdsGrouped(
    jobs.map((job) => job._id)
  );
  const countByJobId = new Map(
    counts.map((row) => [String(row._id), row.count])
  );
  const authorIds = [
    ...new Set(
      jobs
        .map((job) => (job as { added_by?: unknown }).added_by)
        .filter(Boolean)
        .map(String)
    ),
  ];
  const authors = await findAdminUserEmailsByIds(authorIds);
  const emailByUserId = new Map(
    authors.map((row) => [String(row._id), row.email as string])
  );
  return jobs.map((job) => {
    const typed = job as {
      _id: unknown;
      job_title?: string;
      status?: string;
      added_by?: unknown;
      createdAt?: Date;
      organizationProfileId?: string | null;
      organizationProfileName?: string | null;
    };
    return {
      _id: String(typed._id),
      job_title: typed.job_title ?? null,
      status: typed.status ?? null,
      organizationProfileId: typed.organizationProfileId ?? null,
      organizationProfileName: typed.organizationProfileName ?? null,
      added_by: typed.added_by ? String(typed.added_by) : null,
      added_by_email: typed.added_by
        ? (emailByUserId.get(String(typed.added_by)) ?? null)
        : null,
      applications: countByJobId.get(String(typed._id)) ?? 0,
      createdAt: typed.createdAt ?? null,
    };
  });
}
