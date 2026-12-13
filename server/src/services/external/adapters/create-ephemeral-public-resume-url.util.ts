import { isS3StoredUrl, parseS3Url } from "../../../utils/s3-url.util";
import {
  resolveSignedUrl,
  signS3UrlsCached,
} from "../../aws-s3/sign-s3-urls.util";

const EPHEMERAL_SIGNED_URL_TTL_SEC = 3600;

export interface EphemeralPublicResumeUrl {
  url: string;

  cleanup: () => Promise<void>;
}

export async function createEphemeralPublicResumeUrl(
  storedUrl: string
): Promise<EphemeralPublicResumeUrl> {
  const isS3Object = Boolean(parseS3Url(storedUrl)) || isS3StoredUrl(storedUrl);
  if (!isS3Object) {
    return {
      url: storedUrl,
      cleanup: async () => undefined,
    };
  }

  const signed = await signS3UrlsCached([storedUrl], {
    allowAnyS3Host: true,
    expiresIn: EPHEMERAL_SIGNED_URL_TTL_SEC,
  });
  const url = resolveSignedUrl(signed, storedUrl) ?? storedUrl;

  return {
    url,
    cleanup: async () => undefined,
  };
}
