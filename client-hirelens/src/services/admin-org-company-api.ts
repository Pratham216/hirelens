import { isAxiosError } from "@hirelens/api-client/axios-helpers";
import { adminApiClient } from "@/api/client/admin-api-client";
import type { CompanySlugPlan } from "@/types/admin";

const companyPath = (orgId: string, profileId: string) =>
  `/org-admin/orgs/${orgId}/companies/${encodeURIComponent(profileId)}`;

const auth = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export interface CompanyWriteResult {
  changed: boolean;
  reason?: string;
}

export interface CompanySlugResult extends CompanyWriteResult {
  plan: CompanySlugPlan;
}

async function keepConflict<T>(request: Promise<{ data: { data: T } }>) {
  try {
    return (await request).data.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      return (error.response.data as { data: T }).data;
    }
    throw error;
  }
}

export function updateAdminCompany(
  token: string,
  orgId: string,
  profileId: string,
  body: Record<string, string | null>
): Promise<CompanyWriteResult> {
  return keepConflict(
    adminApiClient.patch<{ data: CompanyWriteResult }>(
      companyPath(orgId, profileId),
      body,
      auth(token)
    )
  );
}

export async function previewAdminCompanySlug(
  token: string,
  orgId: string,
  profileId: string,
  slug: string
): Promise<CompanySlugPlan> {
  const res = await adminApiClient.post<{ data: CompanySlugPlan }>(
    `${companyPath(orgId, profileId)}/slug-preview`,
    { slug },
    auth(token)
  );
  return res.data.data;
}

export function changeAdminCompanySlug(
  token: string,
  orgId: string,
  profileId: string,
  body: { slug: string; expectedCurrentSlug: string }
): Promise<CompanySlugResult> {
  return keepConflict(
    adminApiClient.patch<{ data: CompanySlugResult }>(
      `${companyPath(orgId, profileId)}/slug`,
      body,
      auth(token)
    )
  );
}
