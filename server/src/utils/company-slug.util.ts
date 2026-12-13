import { buildAgencySlug } from "./build-agency-slug.util";

export interface CompanySlugSource {
  profileId?: string | null;
  organization_name?: string | null;
  portalSlug?: string | null;
}

export function companySlugFor(
  profile: CompanySlugSource | null | undefined,
  fallbackName?: string | null
): string {
  return (
    buildAgencySlug(profile?.portalSlug) ||
    buildAgencySlug(profile?.organization_name ?? fallbackName)
  );
}

export function findCompanyProfile<T extends CompanySlugSource>(
  profiles: T[] | null | undefined,
  profileId: string | null | undefined,
  profileName: string | null | undefined
): T | null {
  const list = profiles ?? [];
  if (profileId) {
    return list.find((profile) => profile.profileId === profileId) ?? null;
  }
  const name = (profileName ?? "").trim().toLowerCase();
  if (!name) {
    return null;
  }
  const matches = list.filter(
    (profile) => profile.organization_name?.trim().toLowerCase() === name
  );
  return matches.length === 1 ? matches[0] : null;
}

export function loginCompanySlug(
  profiles: CompanySlugSource[] | null | undefined,
  profileId: string | null | undefined,
  profileName: string | null | undefined
): string {
  return companySlugFor(
    findCompanyProfile(profiles, profileId, profileName),
    profileName
  );
}

export function readClientCompanySlug(
  organisation: unknown,
  profileId: string | null | undefined,
  profileName: string | null | undefined
): string | null {
  const profiles =
    organisation &&
    typeof organisation === "object" &&
    "organizationProfiles" in organisation &&
    Array.isArray(organisation.organizationProfiles)
      ? (organisation.organizationProfiles as CompanySlugSource[])
      : [];
  return loginCompanySlug(profiles, profileId, profileName) || null;
}
