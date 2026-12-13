import { isAxiosError } from "@hirelens/api-client/axios-helpers";
import { adminApiClient } from "@/api/client/admin-api-client";
import type { CompanyWebsitePlan, SlugChangePlan } from "@/types/admin";

interface SlugChangeBody {
  slug: string;
  rewriteClientEmails: boolean;
  expectedCurrentSlug?: string | null;
}

export interface SlugChangeResult {
  changed: boolean;
  reason?: string;
  plan: SlugChangePlan;
}

export async function previewAdminOrgSlug(
  token: string,
  orgId: string,
  body: SlugChangeBody
): Promise<SlugChangePlan> {
  const res = await adminApiClient.post<{ data: SlugChangePlan }>(
    `/org-admin/orgs/${orgId}/slug-preview`,
    body,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.data;
}

export async function changeAdminOrgSlug(
  token: string,
  orgId: string,
  body: SlugChangeBody
): Promise<SlugChangeResult> {
  try {
    const res = await adminApiClient.patch<{ data: SlugChangeResult }>(
      `/org-admin/orgs/${orgId}/slug`,
      body,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      return (error.response.data as { data: SlugChangeResult }).data;
    }
    throw error;
  }
}

interface WebsiteChangeBody {
  website: string;
  rewriteClientEmails: boolean;
  expectedCurrentWebsite?: string | null;
}

export interface WebsiteChangeResult {
  changed: boolean;
  reason?: string;
  plan: CompanyWebsitePlan;
}

const companyPath = (orgId: string, profileId: string) =>
  `/org-admin/orgs/${orgId}/companies/${encodeURIComponent(profileId)}`;

export async function previewAdminCompanyWebsite(
  token: string,
  orgId: string,
  profileId: string,
  body: WebsiteChangeBody
): Promise<CompanyWebsitePlan> {
  const res = await adminApiClient.post<{ data: CompanyWebsitePlan }>(
    `${companyPath(orgId, profileId)}/website-preview`,
    body,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data.data;
}

export async function changeAdminCompanyWebsite(
  token: string,
  orgId: string,
  profileId: string,
  body: WebsiteChangeBody
): Promise<WebsiteChangeResult> {
  try {
    const res = await adminApiClient.patch<{ data: WebsiteChangeResult }>(
      `${companyPath(orgId, profileId)}/website`,
      body,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      return (error.response.data as { data: WebsiteChangeResult }).data;
    }
    throw error;
  }
}
