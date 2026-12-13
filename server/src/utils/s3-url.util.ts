export const S3_DEFAULT_REGION = "ap-south-1";

const LEADING_SLASH_REGEX = /^\//;

function configuredBucket(): string | null {
  return process.env.S3_BUCKET_NAME || null;
}

function legacyBuckets(): string[] {
  return (process.env.S3_LEGACY_BUCKETS ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function readableBuckets(): string[] {
  const buckets = [configuredBucket(), ...legacyBuckets()];
  return buckets.filter((bucket): bucket is string => Boolean(bucket));
}

export function listReadableS3Buckets(): string[] {
  return readableBuckets();
}

function decodeS3Key(pathname: string): string {
  const raw = pathname.replace(LEADING_SLASH_REGEX, "");
  if (!raw) {
    return "";
  }
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export interface S3ObjectLocation {
  bucket: string;
  key: string;
}

const VIRTUAL_HOSTED_REGEX = /^(.+)\.s3[.-][a-z0-9-]+\.amazonaws\.com$/;
const PATH_STYLE_HOST_REGEX = /^s3[.-][a-z0-9-]+\.amazonaws\.com$/;
const S3_GLOBAL_HOST = "s3.amazonaws.com";
const S3_HOST_SUFFIX = ".s3.amazonaws.com";

export function parseS3Url(url: string): S3ObjectLocation | null {
  if (!URL.canParse(url)) {
    return null;
  }
  const parsed = new URL(url);

  const suffix = S3_HOST_SUFFIX;
  const virtualHosted =
    parsed.hostname === S3_GLOBAL_HOST
      ? null
      : (parsed.hostname.match(VIRTUAL_HOSTED_REGEX)?.[1] ??
        (parsed.hostname.endsWith(suffix)
          ? parsed.hostname.slice(0, -suffix.length)
          : null));
  if (virtualHosted) {
    const key = decodeS3Key(parsed.pathname);
    if (!key) {
      return null;
    }
    return { bucket: virtualHosted, key };
  }

  const regionalHost = parsed.hostname.match(PATH_STYLE_HOST_REGEX);
  const globalHost = parsed.hostname === S3_GLOBAL_HOST;
  if (regionalHost || globalHost) {
    const segments = decodeS3Key(parsed.pathname).split("/");
    const bucket = segments[0];
    const key = segments.slice(1).join("/");
    if (!(bucket && key)) {
      return null;
    }
    return { bucket, key };
  }
  return null;
}

export function extractS3SourceLocation(
  url: string | null | undefined
): S3ObjectLocation | null {
  if (!url) {
    return null;
  }
  const location = parseS3Url(url);
  if (!location) {
    return null;
  }
  if (!readableBuckets().includes(location.bucket)) {
    return null;
  }
  return location;
}

function extractKey(url: string): string | null {
  const bucket = configuredBucket();
  if (!bucket) {
    return null;
  }
  if (!URL.canParse(url)) {
    return null;
  }
  const parsed = new URL(url);

  const hostPrefix = `${bucket}.s3.`;
  if (
    parsed.hostname === `${bucket}.s3.amazonaws.com` ||
    parsed.hostname.startsWith(hostPrefix)
  ) {
    return parsed.pathname.replace(LEADING_SLASH_REGEX, "") || null;
  }

  const pathPrefix = `/${bucket}/`;
  if (parsed.pathname.startsWith(pathPrefix)) {
    return parsed.pathname.slice(pathPrefix.length) || null;
  }
  return null;
}

export function isS3StoredUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }
  const bucket = configuredBucket();
  if (!bucket) {
    return false;
  }
  if (!URL.canParse(url)) {
    return false;
  }
  const parsed = new URL(url);
  return (
    parsed.hostname ===
      `${bucket}.s3.${process.env.AWS_REGION || S3_DEFAULT_REGION}.amazonaws.com` ||
    parsed.hostname === `${bucket}.s3.amazonaws.com` ||
    parsed.hostname.endsWith(`.${bucket}.s3.amazonaws.com`) ||
    parsed.pathname.startsWith(`/${bucket}/`)
  );
}

export function extractS3ObjectKey(url: string): string | null {
  return extractKey(url);
}
