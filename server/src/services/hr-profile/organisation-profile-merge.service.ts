import { randomUUID } from "node:crypto";
import { buildAgencySlug } from "../../utils/build-agency-slug.util";

export interface UpdateOrganisationParams {
  userHrOrganisationId: string;
  profileIndex?: number;
  organization_name?: string;
  website?: string;
  linkedIn?: string;
  instagram?: string;
  facebook?: string;
  description?: string;
  industry?: string;
  companySize?: string;
  foundedIn?: string;
  headquarters?: string;
  primaryColor?: string;
  secondaryColor?: string;
  profilePictureUrl?: string;
  bannerImageUrl?: string;
}

const LEGACY_PROFILE_FIELD_KEYS = [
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
] as const;

const hasMeaningfulProfileData = (profile: Record<string, unknown>): boolean =>
  LEGACY_PROFILE_FIELD_KEYS.some((key) => {
    const value = profile[key];
    return value !== null && value !== undefined && String(value).trim() !== "";
  });

export const getLegacyProfileFromOrganisation = (
  organisationDoc: Record<string, unknown>
): Record<string, unknown> => {
  const profile: Record<string, unknown> = {};
  for (const key of LEGACY_PROFILE_FIELD_KEYS) {
    profile[key] = organisationDoc[key] ?? null;
  }
  const orgName =
    typeof organisationDoc.organization_name === "string"
      ? organisationDoc.organization_name
      : "";
  profile.slug = buildAgencySlug(orgName) || null;
  return profile;
};

export const buildProfileDataFromParams = (
  params: UpdateOrganisationParams
): Record<string, unknown> => {
  const profileData: Record<string, unknown> = {
    organization_name: params.organization_name,
    website: params.website,
    linkedIn: params.linkedIn,
    instagram: params.instagram,
    facebook: params.facebook,
    description: params.description,
    industry: params.industry,
    companySize: params.companySize,
    foundedIn: params.foundedIn,
    headquarters: params.headquarters,
    primaryColor: params.primaryColor,
    secondaryColor: params.secondaryColor,
  };
  if (params.profilePictureUrl) {
    profileData.profilePicture = params.profilePictureUrl;
  }
  if (params.bannerImageUrl) {
    profileData.bannerImage = params.bannerImageUrl;
  }
  return profileData;
};

export const cloneCurrentProfiles = (
  organisationDoc: Record<string, unknown>,
  legacyProfile: Record<string, unknown>
): Record<string, unknown>[] => {
  const rawProfiles = organisationDoc.organizationProfiles;
  const currentProfiles: Record<string, unknown>[] = Array.isArray(rawProfiles)
    ? rawProfiles.flatMap((profile: unknown) =>
        profile !== null && typeof profile === "object"
          ? [Object.fromEntries(Object.entries(profile))]
          : []
      )
    : [];

  if (currentProfiles.length === 0 && hasMeaningfulProfileData(legacyProfile)) {
    currentProfiles.push({ ...legacyProfile, profileId: randomUUID() });
  }
  if (
    currentProfiles.length > 0 &&
    !hasMeaningfulProfileData(currentProfiles[0]) &&
    hasMeaningfulProfileData(legacyProfile)
  ) {
    currentProfiles[0] = {
      ...legacyProfile,
      profileId: currentProfiles[0].profileId || randomUUID(),
    };
  }
  return currentProfiles;
};

const resolveNameForSlug = (
  mergedProfile: Record<string, unknown>,
  existingProfile: Record<string, unknown>
): string => {
  if (typeof mergedProfile.organization_name === "string") {
    return mergedProfile.organization_name;
  }
  if (typeof existingProfile.organization_name === "string") {
    return existingProfile.organization_name;
  }
  return "";
};

export const mergeProfileAtIndex = (
  currentProfiles: Record<string, unknown>[],
  profileIndex: number | undefined,
  profileData: Record<string, unknown>
): void => {
  const safeIndex =
    typeof profileIndex === "number" && profileIndex >= 0 ? profileIndex : 0;

  while (currentProfiles.length <= safeIndex) {
    currentProfiles.push({ profileId: randomUUID() });
  }

  const existingProfile = currentProfiles[safeIndex] ?? {};
  const mergedProfile: Record<string, unknown> = {
    ...existingProfile,
    ...profileData,
    profileId: existingProfile.profileId || randomUUID(),
  };
  const slug = buildAgencySlug(
    resolveNameForSlug(mergedProfile, existingProfile)
  );
  if (slug) {
    mergedProfile.slug = slug;
  }
  currentProfiles[safeIndex] = mergedProfile;
};
