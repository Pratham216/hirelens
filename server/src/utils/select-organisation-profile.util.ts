import type { OrganisationData } from "../types/organisation-data.type";

function compactProfileOverrides(profile: OrganisationData): OrganisationData {
  return Object.fromEntries(
    Object.entries(profile).filter(([, value]) => {
      if (value === null || value === undefined) {
        return false;
      }
      if (typeof value === "string" && value.trim() === "") {
        return false;
      }
      return true;
    })
  ) as OrganisationData;
}

export const selectOrganisationProfile = (
  organisation: OrganisationData | null | undefined,
  _profileIndex = 0,
  profileId?: string | null,
  profileName?: string | null
): OrganisationData | null => {
  if (!organisation) {
    return null;
  }

  const profiles = organisation.organizationProfiles || [];
  const name = (
    profileName?.trim() ||
    organisation.organization_name?.trim() ||
    ""
  ).toLowerCase();
  const matches = profileId
    ? profiles.filter((profile) => profile.profileId === profileId)
    : profiles.filter(
        (profile) =>
          profile.organization_name?.trim().toLowerCase() === name && name
      );
  const profileOverrides = matches.length === 1 ? matches[0] : null;

  if (!profileOverrides) {
    return profileId || profileName?.trim() || matches.length > 1
      ? null
      : organisation;
  }

  return {
    ...organisation,
    ...compactProfileOverrides(profileOverrides),
  };
};
