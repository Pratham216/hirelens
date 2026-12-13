export interface MoveCompanyProfile {
  profileId?: string | null;
  organization_name?: string | null;
}

export interface MoveCompanyOrganisation {
  organization_name?: string | null;
  organizationProfiles?: MoveCompanyProfile[] | null;
}

export interface MoveCompanyReference {
  profileId?: string | null;
  profileName?: string | null;
}

const normalize = (value?: string | null) => value?.trim().toLowerCase() || "";

export function planCompanyMove(
  source: MoveCompanyOrganisation,
  target: MoveCompanyOrganisation,
  reference: MoveCompanyReference
): { profileId: string; profileName: string; profileIndex: number } | null {
  const sourceProfiles = source.organizationProfiles ?? [];
  const sourceName = normalize(
    reference.profileName || source.organization_name
  );
  const sourceMatches = reference.profileId
    ? sourceProfiles.filter(
        (profile) => profile.profileId === reference.profileId
      )
    : sourceProfiles.filter(
        (profile) => normalize(profile.organization_name) === sourceName
      );
  if (sourceMatches.length !== 1) {
    return null;
  }
  const companyName = normalize(sourceMatches[0].organization_name);
  if (!companyName) {
    return null;
  }
  const targetProfiles = target.organizationProfiles ?? [];
  const matches = targetProfiles
    .map((profile, profileIndex) => ({ profile, profileIndex }))
    .filter(
      ({ profile }) => normalize(profile.organization_name) === companyName
    );
  if (matches.length !== 1 || !matches[0].profile.profileId) {
    return null;
  }
  return {
    profileId: matches[0].profile.profileId,
    profileName: matches[0].profile.organization_name?.trim() || "",
    profileIndex: matches[0].profileIndex,
  };
}
