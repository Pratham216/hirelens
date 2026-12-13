const LEGACY_ROOT_PROFILE_FIELD_KEYS = [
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

const trimOrNull = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }
  return value.trim() || null;
};

function profileNamesMatch(left: unknown, right: unknown): boolean {
  const leftName = trimOrNull(left);
  const rightName = trimOrNull(right);
  return Boolean(leftName && rightName && leftName === rightName);
}

export function buildRootSyncPayloadFromProfile(
  profile: Record<string, unknown>
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const key of LEGACY_ROOT_PROFILE_FIELD_KEYS) {
    if (profile[key] !== undefined) {
      payload[key] = profile[key];
    }
  }
  return payload;
}

interface SyncRootFromProfilesParams {
  rootOrganizationName?: unknown;
  profiles: Record<string, unknown>[];
  updatedProfileIndex: number;
}

export function resolveRootSyncProfile(
  params: SyncRootFromProfilesParams
): Record<string, unknown> | null {
  const updatedProfile = params.profiles[params.updatedProfileIndex];
  if (
    updatedProfile &&
    profileNamesMatch(
      updatedProfile.organization_name,
      params.rootOrganizationName
    )
  ) {
    return updatedProfile;
  }

  const primaryProfile = params.profiles[0];
  if (
    primaryProfile &&
    profileNamesMatch(
      primaryProfile.organization_name,
      params.rootOrganizationName
    )
  ) {
    return primaryProfile;
  }

  if (params.updatedProfileIndex === 0 && primaryProfile) {
    return primaryProfile;
  }

  return null;
}
