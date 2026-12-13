import { toReadableS3Url } from "./presigned-get.util";

export async function signS3UrlsCached(
  urls: ReadonlyArray<string | null | undefined>,
  options?: { allowAnyS3Host?: boolean; expiresIn?: number }
): Promise<Map<string, string>> {
  const expiresIn = options?.expiresIn ?? 900;
  const signOptions =
    options?.allowAnyS3Host === true ? { allowAnyS3Host: true } : undefined;
  const unique = [
    ...new Set(urls.filter((url): url is string => Boolean(url))),
  ];
  const entries = await Promise.all(
    unique.map(
      async (url) =>
        [url, await toReadableS3Url(url, expiresIn, signOptions)] as const
    )
  );
  return new Map(entries);
}

export function resolveSignedUrl(
  signed: Map<string, string>,
  url: string | null | undefined
): string | null | undefined {
  if (!url) {
    return url;
  }
  return signed.get(url) ?? url;
}
