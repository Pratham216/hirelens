import { resolveSignedUrl, signS3UrlsCached } from "./sign-s3-urls.util";

export function profileImageUrls(
  profile: Record<string, unknown>
): Array<string | null | undefined> {
  const { profilePicture, bannerImage } = profile as {
    profilePicture?: string | null;
    bannerImage?: string | null;
  };
  return [profilePicture, bannerImage];
}

export async function signOrganisationImageFields(
  profile: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const signed = await signS3UrlsCached(profileImageUrls(profile));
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
}
