import { buildAgencySlug } from "../nav/slugs";

export const COMPANY_DETAIL_FIELDS = [
  { key: "organization_name", label: "Name" },
  { key: "linkedIn", label: "LinkedIn" },
  { key: "companyLinkedin", label: "Company LinkedIn" },
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "industry", label: "Industry" },
  { key: "companySize", label: "Company size" },
  { key: "foundedIn", label: "Founded in" },
  { key: "headquarters", label: "Headquarters" },
  { key: "primaryColor", label: "Primary colour" },
  { key: "secondaryColor", label: "Secondary colour" },
  { key: "description", label: "Description" },
] as const;

export type CompanyDetailKey = (typeof COMPANY_DETAIL_FIELDS)[number]["key"];

export interface AdminCompanyProfile {
  id: string;
  name: string;
  website: string | null;
  portalSlug: string | null;
  values: Record<CompanyDetailKey, string>;
}

const NON_ALNUM = /[^a-z0-9]/g;
const PROTOCOL = /^https?:\/\//;
const WWW = /^www\./;

const text = (value: unknown): string =>
  typeof value === "string" ? value : "";

export function readCompanyProfile(
  record: Record<string, unknown>
): AdminCompanyProfile {
  const values = Object.fromEntries(
    COMPANY_DETAIL_FIELDS.map((field) => [field.key, text(record[field.key])])
  ) as Record<CompanyDetailKey, string>;
  return {
    id: text(record.profileId),
    name: text(record.organization_name) || "Unnamed company",
    website: text(record.website) || null,
    portalSlug: text(record.portalSlug).trim() || null,
    values,
  };
}

export function companyLoginDomain(
  website: string | null,
  companyName: string
): string {
  const fallback = `${companyName.toLowerCase().replace(NON_ALNUM, "")}.com`;
  const host = (website ?? "")
    .trim()
    .toLowerCase()
    .replace(PROTOCOL, "")
    .replace(WWW, "")
    .split("/")[0]
    .split(":")[0];
  return host || fallback;
}

export function companyPortalSummary(
  orgSlug: string | null,
  profile: Pick<AdminCompanyProfile, "name" | "website" | "portalSlug">
): {
  companySlug: string;
  slugSource: "stored" | "name";
  loginEmail: string | null;
  defaultPassword: string | null;
  portalPath: string | null;
} {
  const stored = buildAgencySlug(profile.portalSlug);
  const companySlug = stored || buildAgencySlug(profile.name);
  const org = buildAgencySlug(orgSlug);
  return {
    companySlug,
    slugSource: stored ? "stored" : "name",
    loginEmail: org
      ? `${org}@${companyLoginDomain(profile.website, profile.name)}`
      : null,
    defaultPassword: org && companySlug ? `${companySlug}@${org}` : null,
    portalPath:
      org && companySlug ? `/client/${org}/${companySlug}/jobs` : null,
  };
}

export function companyDetailPatch(
  key: CompanyDetailKey,
  next: string
): Record<string, string | null> {
  const trimmed = next.trim();
  return { [key]: trimmed || key === "organization_name" ? trimmed : null };
}
