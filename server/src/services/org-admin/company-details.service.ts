import { commitCompanyDetails } from "@queries/org-company.queries";
import { findOrgForSlugChange } from "@queries/org-slug.queries";
import { companySlugFor } from "../../utils/company-slug.util";

export const COMPANY_DETAIL_FIELDS = [
  "organization_name",
  "linkedIn",
  "companyLinkedin",
  "instagram",
  "facebook",
  "description",
  "industry",
  "companySize",
  "foundedIn",
  "headquarters",
  "primaryColor",
  "secondaryColor",
] as const;

export type CompanyDetailField = (typeof COMPANY_DETAIL_FIELDS)[number];
export type CompanyDetailsPatch = Partial<
  Record<CompanyDetailField, string | null>
>;

const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function normaliseCompanyPatch(
  patch: CompanyDetailsPatch
):
  | { ok: true; set: Record<string, string | null> }
  | { ok: false; reason: string } {
  const set: Record<string, string | null> = {};
  for (const field of COMPANY_DETAIL_FIELDS) {
    if (!(field in patch)) {
      continue;
    }
    const value = patch[field]?.trim() || null;
    if (field === "organization_name" && !value) {
      return { ok: false, reason: "Company name cannot be empty" };
    }
    if (
      (field === "primaryColor" || field === "secondaryColor") &&
      value &&
      !COLOR_PATTERN.test(value)
    ) {
      return { ok: false, reason: `${field} must look like #1a2b3c` };
    }
    set[field] = value;
  }
  if (Object.keys(set).length === 0) {
    return { ok: false, reason: "Nothing to change" };
  }
  return { ok: true, set };
}

interface ProfileLike {
  profileId?: string | null;
  organization_name?: string | null;
  portalSlug?: string | null;
}

function renameBlocker(
  profiles: Array<{
    profileId?: string | null;
    organization_name?: string | null;
  }>,
  profileId: string,
  rename: string
): string | null {
  const clash = profiles.some(
    (other) =>
      other.profileId !== profileId &&
      other.organization_name?.trim().toLowerCase() === rename.toLowerCase()
  );
  return clash ? "Another company in this organisation has that name" : null;
}

const sameName = (left: string | null, right: string | null): boolean =>
  (left?.trim() ?? null) === (right?.trim() ?? null);

function planCompanyUpdate(
  profiles: ProfileLike[],
  profile: ProfileLike,
  patch: CompanyDetailsPatch
):
  | { ok: true; set: Record<string, string | null>; rename: string | null }
  | { ok: false; reason: string } {
  const normalised = normaliseCompanyPatch(patch);
  if (!normalised.ok) {
    return normalised;
  }
  const set = normalised.set;
  const newName = set.organization_name;
  const rename =
    typeof newName === "string" && newName !== profile.organization_name?.trim()
      ? newName
      : null;
  const blocker = rename
    ? renameBlocker(profiles, profile.profileId ?? "", rename)
    : null;
  if (blocker) {
    return { ok: false, reason: blocker };
  }
  if (rename && !profile.portalSlug) {
    set.portalSlug = companySlugFor(profile) || null;
  }
  return { ok: true, set, rename };
}

export async function updateCompanyDetails(
  orgId: string,
  profileId: string,
  patch: CompanyDetailsPatch,
  expectedName: string | null
) {
  const org = await findOrgForSlugChange(orgId);
  const profiles = org?.organizationProfiles ?? [];
  const matches = profiles.filter((profile) => profile.profileId === profileId);
  if (!org || matches.length !== 1) {
    return null;
  }
  const profile = matches[0];
  const oldName = profile.organization_name ?? null;
  if (!sameName(oldName, expectedName)) {
    return { changed: false as const, reason: "Company changed; reload" };
  }
  const planned = planCompanyUpdate(profiles, profile, patch);
  if (!planned.ok) {
    return { changed: false as const, reason: planned.reason };
  }
  const { set, rename } = planned;
  try {
    await commitCompanyDetails({ orgId, profileId, oldName, set, rename });
  } catch (error) {
    return {
      changed: false as const,
      reason:
        error instanceof Error ? error.message : "Company update rolled back",
    };
  }
  return { changed: true as const, profileId, set };
}
