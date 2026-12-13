import { adminApiClient } from "@/api/client/admin-api-client";
import type {
  AdminOrg,
  AdminOrgDetail,
  AdminOrgJob,
  AdminOrgUser,
  AdminUserSearchResult,
  DriftReport,
  MovePreview,
  MoveResult,
} from "@/types/admin";

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function assignAdminCompany(
  token: string,
  orgId: string,
  body: {
    kind: "job" | "client";
    recordId: string;
    profileId: string;
    expectedProfileId: string | null;
  }
): Promise<void> {
  await adminApiClient.patch(
    `/org-admin/orgs/${orgId}/company-assignment`,
    body,
    { headers: authHeaders(token) }
  );
}

export async function fetchAdminOrgs(
  token: string,
  search?: string
): Promise<AdminOrg[]> {
  const res = await adminApiClient.get<{ data: AdminOrg[] }>(
    "/org-admin/orgs",
    {
      headers: authHeaders(token),
      params: search ? { search } : undefined,
    }
  );
  return res.data.data;
}

export async function fetchAdminOrg(
  token: string,
  orgId: string
): Promise<AdminOrgDetail> {
  const res = await adminApiClient.get<{ data: AdminOrgDetail }>(
    `/org-admin/orgs/${orgId}`,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function createAdminOrg(
  token: string,
  body: { organization_name: string; website?: string }
): Promise<{ organisationId: string }> {
  const res = await adminApiClient.post<{ data: { organisationId: string } }>(
    "/org-admin/orgs",
    body,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function patchAdminOrg(
  token: string,
  orgId: string,
  body: Record<string, unknown>
): Promise<void> {
  await adminApiClient.patch(`/org-admin/orgs/${orgId}`, body, {
    headers: authHeaders(token),
  });
}

export async function deleteAdminOrg(
  token: string,
  orgId: string
): Promise<{
  deleted: boolean;
  reason?: string;
  users: number;
  jobs: number;
}> {
  const res = await adminApiClient.delete<{
    data: { deleted: boolean; reason?: string; users: number; jobs: number };
  }>(`/org-admin/orgs/${orgId}`, { headers: authHeaders(token) });
  return res.data.data;
}

export async function fetchAdminOrgUsers(
  token: string,
  orgId: string,
  includeClients: boolean
): Promise<AdminOrgUser[]> {
  const res = await adminApiClient.get<{ data: AdminOrgUser[] }>(
    `/org-admin/orgs/${orgId}/users`,
    {
      headers: authHeaders(token),
      params: includeClients ? { includeClients: "true" } : undefined,
    }
  );
  return res.data.data;
}

export async function fetchAdminClientsWithAccess(
  token: string,
  orgId: string
): Promise<AdminOrgUser[]> {
  const res = await adminApiClient.get<{ data: AdminOrgUser[] }>(
    `/org-admin/orgs/${orgId}/clients-with-access`,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function previewAdminUserMove(
  token: string,
  body: { userId: string; targetOrganisationId: string; moveJobs?: boolean }
): Promise<MovePreview> {
  const res = await adminApiClient.post<{ data: MovePreview }>(
    "/org-admin/users/move-preview",
    body,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function applyAdminUserMove(
  token: string,
  body: { userId: string; targetOrganisationId: string; moveJobs?: boolean }
): Promise<MoveResult> {
  const res = await adminApiClient.post<{ data: MoveResult }>(
    "/org-admin/users/move",
    body,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function createAdminUser(
  token: string,
  body: {
    email: string;
    password: string;
    firstName: string;
    lastName?: string;
    organisationId: string;
    role?: string;
  }
): Promise<{ userId: string }> {
  const res = await adminApiClient.post<{ data: { userId: string } }>(
    "/org-admin/users",
    body,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function patchAdminUserRole(
  token: string,
  userId: string,
  role: string
): Promise<void> {
  await adminApiClient.patch(
    `/org-admin/users/${userId}/role`,
    { role },
    { headers: authHeaders(token) }
  );
}

export async function patchAdminUserActive(
  token: string,
  userId: string,
  isActive: boolean
): Promise<void> {
  await adminApiClient.patch(
    `/org-admin/users/${userId}/active`,
    { isActive },
    { headers: authHeaders(token) }
  );
}

export async function detachAdminClientUser(
  token: string,
  userId: string
): Promise<void> {
  await adminApiClient.post(
    `/org-admin/users/${userId}/detach-client`,
    {},
    { headers: authHeaders(token) }
  );
}

export async function resetAdminClientPassword(
  token: string,
  userId: string
): Promise<{ password: string }> {
  const res = await adminApiClient.post<{ data: { password: string } }>(
    `/org-admin/users/${userId}/reset-client-password`,
    {},
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function fetchAdminOrgJobs(
  token: string,
  orgId: string
): Promise<AdminOrgJob[]> {
  const pageSize = 200;
  const jobs = new Map<string, AdminOrgJob>();
  for (let offset = 0; offset <= 1_000_000; offset += pageSize) {
    const res = await adminApiClient.get<{ data: AdminOrgJob[] }>(
      `/org-admin/orgs/${orgId}/jobs`,
      { headers: authHeaders(token), params: { limit: pageSize, offset } }
    );
    for (const job of res.data.data) {
      jobs.set(job._id, job);
    }
    if (res.data.data.length < pageSize) {
      return [...jobs.values()];
    }
  }
  return Promise.reject(
    new Error("Too many jobs to load; narrow the request.")
  );
}

export async function fetchAdminUserSearch(
  token: string,
  q: string
): Promise<AdminUserSearchResult[]> {
  const res = await adminApiClient.get<{ data: AdminUserSearchResult[] }>(
    "/org-admin/users/search",
    { headers: authHeaders(token), params: { q } }
  );
  return res.data.data;
}

export async function fetchAdminUserRecord(
  token: string,
  userId: string
): Promise<Record<string, unknown>> {
  const res = await adminApiClient.get<{ data: Record<string, unknown> }>(
    `/org-admin/users/${userId}/record`,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function fetchAdminJobRecord(
  token: string,
  jobId: string
): Promise<Record<string, unknown>> {
  const res = await adminApiClient.get<{ data: Record<string, unknown> }>(
    `/org-admin/jobs/${jobId}/record`,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function fetchAdminDrift(token: string): Promise<DriftReport> {
  const res = await adminApiClient.get<{ data: DriftReport }>(
    "/org-admin/drift",
    {
      headers: authHeaders(token),
    }
  );
  return res.data.data;
}
