import { parseS3Url, type S3ObjectLocation } from "../../utils/s3-url.util";

export async function resolveLegacyPlusKey(
  storedUrl: string,
  location: S3ObjectLocation,
  lookup: (
    candidate: S3ObjectLocation
  ) => Promise<"exists" | "missing" | "unavailable">
): Promise<S3ObjectLocation> {
  if (!URL.canParse(storedUrl)) {
    return location;
  }
  const url = new URL(storedUrl);
  if (!url.pathname.includes("+")) {
    return location;
  }
  url.pathname = url.pathname.replaceAll("+", "%20");
  const alternate = parseS3Url(url.toString());
  if (!alternate || alternate.key === location.key) {
    return location;
  }
  if ((await lookup(location)) !== "missing") {
    return location;
  }
  const candidate = { bucket: location.bucket, key: alternate.key };
  return (await lookup(candidate)) === "exists" ? candidate : location;
}
