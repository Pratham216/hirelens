import { randomUUID } from "node:crypto";
import { saveDocument } from "@queries/cross-model/transactions.queries";
import { findOrganisationForEdit } from "@queries/organisation.queries";
import type { OrganisationProfileFields } from "../../types/organisation-profile-fields.type";
import { buildAgencySlug } from "../../utils/build-agency-slug.util";

const PROFILE_KEYS = [
  "organization_name",
  "website",
  "linkedIn",
  "instagram",
  "facebook",
  "companyLinkedin",
  "description",
  "industry",
  "companySize",
  "foundedIn",
  "headquarters",
  "bannerImage",
  "profilePicture",
  "primaryColor",
  "secondaryColor",
  "slug",
] as const;

export interface EnsuredCompanyProfile {
  profileIndex: number;
  profileId: string;
  organizationProfileName: string;
}

type ProfileLike = Record<string, string | null | undefined>;

const trimOrNull = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const cloneProfileFields = (
  source: OrganisationProfileFields
): Record<string, string | null> => {
  const cloned: Record<string, string | null> = {};
  for (const key of PROFILE_KEYS) {
    cloned[key] = trimOrNull(
      typeof source[key] === "string" ? source[key] : null
    );
  }
  return cloned;
};

const normalizeName = (name: string | null | undefined): string =>
  (name || "").trim().toLowerCase();

function uniqueProfileIndex(
  profiles: Array<{ organization_name?: string | null }>,
  companyName: string
): number {
  const matches = profiles.flatMap((profile, index) =>
    normalizeName(profile.organization_name) === normalizeName(companyName)
      ? [index]
      : []
  );
  return matches.length > 1 ? -2 : (matches[0] ?? -1);
}

const hasMeaningfulProfileData = (profile: ProfileLike): boolean =>
  PROFILE_KEYS.some((key) => trimOrNull(profile[key]) !== null);

const LEGACY_ROOT_FIELD_KEYS = [
  "website",
  "linkedIn",
  "instagram",
  "facebook",
  "companyLinkedin",
  "description",
  "industry",
  "companySize",
  "foundedIn",
  "headquarters",
  "bannerImage",
  "profilePicture",
  "primaryColor",
  "secondaryColor",
] as const;

type LegacyRootOrganisation = Pick<
  OrganisationProfileFields,
  "organization_name" | (typeof LEGACY_ROOT_FIELD_KEYS)[number]
>;

const buildLegacyRootProfile = (
  organisation: LegacyRootOrganisation
): Record<string, string | null> => {
  const organizationName = (organisation.organization_name || "").trim();
  const profile: Record<string, string | null> = {
    organization_name: organizationName || null,
    slug: organizationName ? buildAgencySlug(organizationName) || null : null,
  };
  for (const key of LEGACY_ROOT_FIELD_KEYS) {
    profile[key] = trimOrNull(organisation[key]);
  }
  return profile;
};

const seedLegacyProfileIfArrayEmpty = (
  organisation: LegacyRootOrganisation & {
    organizationProfiles: unknown[];
  }
): boolean => {
  if (
    Array.isArray(organisation.organizationProfiles) &&
    organisation.organizationProfiles.length > 0
  ) {
    return false;
  }

  const legacy = buildLegacyRootProfile(organisation);
  if (!hasMeaningfulProfileData(legacy)) {
    return false;
  }

  organisation.organizationProfiles.push({
    ...legacy,
    profileId: randomUUID(),
  });
  return true;
};

export const ensureCompanyProfileOnOrganisation = async (
  targetOrganisationId: unknown,
  sourceProfile: OrganisationProfileFields | null
): Promise<EnsuredCompanyProfile | null> => {
  if (!(targetOrganisationId && sourceProfile)) {
    return null;
  }

  const companyName = (sourceProfile.organization_name || "").trim();
  if (!companyName) {
    return null;
  }

  const organisation = await findOrganisationForEdit(targetOrganisationId);
  if (!organisation) {
    return null;
  }

  if (!Array.isArray(organisation.organizationProfiles)) {
    organisation.organizationProfiles =
      [] as typeof organisation.organizationProfiles;
  }

  const seededLegacy = seedLegacyProfileIfArrayEmpty(organisation);

  const profiles = organisation.organizationProfiles;
  const existingIndex = uniqueProfileIndex(profiles, companyName);
  if (existingIndex === -2) {
    return null;
  }

  if (existingIndex >= 0) {
    const profile = profiles[existingIndex];
    const hadId = Boolean(profile.profileId);
    if (!profile.profileId) {
      profile.profileId = randomUUID();
    }
    if (seededLegacy || !hadId) {
      await saveDocument(organisation);
    }
    return {
      profileIndex: existingIndex,
      profileId: profile.profileId,
      organizationProfileName: profile.organization_name?.trim() || companyName,
    };
  }

  const clonedProfile = cloneProfileFields(sourceProfile);
  const newProfileId = randomUUID();
  clonedProfile.profileId = newProfileId;
  clonedProfile.organization_name = companyName;
  clonedProfile.slug =
    sourceProfile.slug?.trim() || buildAgencySlug(companyName) || null;
  organisation.organizationProfiles.push(clonedProfile);
  await saveDocument(organisation);

  return {
    profileIndex: organisation.organizationProfiles.length - 1,
    profileId: newProfileId,
    organizationProfileName: companyName,
  };
};
