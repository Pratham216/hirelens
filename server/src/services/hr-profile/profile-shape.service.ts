import { profileImageUrls } from "../aws-s3/sign-organisation-images.util";
import {
  resolveSignedUrl,
  signS3UrlsCached,
} from "../aws-s3/sign-s3-urls.util";

function readOrganisationProfiles(
  organisation: Record<string, unknown>
): Record<string, unknown>[] {
  if (!Array.isArray(organisation.organizationProfiles)) {
    return [];
  }
  return (organisation.organizationProfiles as Record<string, unknown>[]).map(
    (profile) => ({ ...(profile as Record<string, unknown>) })
  );
}

interface ActiveProfileSelection {
  profile: Record<string, unknown>;
  exists: boolean;
}

function selectActiveProfile(
  profiles: Record<string, unknown>[],
  profileIndex: number
): ActiveProfileSelection {
  if (profileIndex < profiles.length) {
    return {
      profile: { ...(profiles[profileIndex] as Record<string, unknown>) },
      exists: true,
    };
  }
  return { profile: {}, exists: false };
}

export interface ShapedHrProfile {
  responseData: Record<string, unknown>;
  organizationProfiles: Record<string, unknown>[];
  activeProfileIndex: number;
  activeProfileExists: boolean;
}

export function shapeHrProfileResponse(
  organisation: Record<string, unknown>,
  profileIndex: number
): ShapedHrProfile {
  const profiles = readOrganisationProfiles(organisation);
  const { profile: selectedProfile, exists } = selectActiveProfile(
    profiles,
    profileIndex
  );
  const baseProfile = profileIndex > 0 ? {} : organisation;
  return {
    responseData: { ...baseProfile, ...selectedProfile },
    organizationProfiles: profiles,
    activeProfileIndex: profileIndex,
    activeProfileExists: exists,
  };
}

export interface SignedHrProfile {
  selected: Record<string, unknown>;
  profiles: Record<string, unknown>[];
}

export async function signHrProfileResponse(
  responseData: Record<string, unknown>,
  profiles: Record<string, unknown>[]
): Promise<SignedHrProfile> {
  const signed = await signS3UrlsCached([
    ...profileImageUrls(responseData),
    ...profiles.flatMap(profileImageUrls),
  ]);
  const signProfile = (
    profile: Record<string, unknown>
  ): Record<string, unknown> => {
    const next = { ...profile };
    if (typeof next.profilePicture === "string" && next.profilePicture) {
      next.profilePicture = resolveSignedUrl(
        signed,
        next.profilePicture as string
      );
    }
    if (typeof next.bannerImage === "string" && next.bannerImage) {
      next.bannerImage = resolveSignedUrl(signed, next.bannerImage as string);
    }
    return next;
  };
  return {
    selected: signProfile(responseData),
    profiles: profiles.map(signProfile),
  };
}
