import {
  GetObjectCommand,
  HeadObjectCommand,
  S3ServiceException,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { StatusCodes } from "../../constants/status-codes";
import { getEnv } from "../../utils/runtime-config.util";
import {
  extractS3ObjectKey,
  extractS3SourceLocation,
  isS3StoredUrl,
  listReadableS3Buckets,
  parseS3Url,
  type S3ObjectLocation,
} from "../../utils/s3-url.util";
import { resolveLegacyPlusKey } from "./legacy-plus-key.util";
import { getS3ClientForBucket } from "./s3-client.util";

function configuredBucket(): string | null {
  return getEnv("S3_BUCKET_NAME") || null;
}

function locationForSigning(
  storedUrl: string,
  options?: { allowAnyS3Host?: boolean }
): S3ObjectLocation | null {
  const allowlisted = extractS3SourceLocation(storedUrl);
  if (allowlisted) {
    return allowlisted;
  }

  if (isS3StoredUrl(storedUrl)) {
    const bucket = configuredBucket();
    const key = extractS3ObjectKey(storedUrl);
    if (bucket && key) {
      return { bucket, key };
    }
  }

  if (options?.allowAnyS3Host) {
    return parseS3Url(storedUrl);
  }

  return null;
}

function candidateLocations(storedUrl: string): S3ObjectLocation[] {
  const primary = locationForSigning(storedUrl, { allowAnyS3Host: true });
  if (!primary) {
    return [];
  }

  const byBucket = new Map<string, S3ObjectLocation>();
  byBucket.set(primary.bucket, primary);

  for (const bucket of listReadableS3Buckets()) {
    if (!byBucket.has(bucket)) {
      byBucket.set(bucket, { bucket, key: primary.key });
    }
  }

  return [...byBucket.values()];
}

async function headExists(location: S3ObjectLocation): Promise<boolean> {
  return (await lookupObject(location)) === "exists";
}

async function lookupObject(
  location: S3ObjectLocation
): Promise<"exists" | "missing" | "unavailable"> {
  const s3 = getS3ClientForBucket(location.bucket);
  try {
    await s3.send(
      new HeadObjectCommand({ Bucket: location.bucket, Key: location.key })
    );
    return "exists";
  } catch (error) {
    return error instanceof S3ServiceException &&
      error.$metadata.httpStatusCode === StatusCodes.NOT_FOUND
      ? "missing"
      : "unavailable";
  }
}

export async function resolveExistingS3Location(
  storedUrl: string
): Promise<S3ObjectLocation | null> {
  const candidates = candidateLocations(storedUrl);
  for (const location of candidates) {
    const resolved = await resolveLegacyPlusKey(
      storedUrl,
      location,
      lookupObject
    );
    if (await headExists(resolved)) {
      return resolved;
    }
  }
  return null;
}

export function signS3Location(
  location: S3ObjectLocation,
  expiresSec = 900
): Promise<string> {
  const s3 = getS3ClientForBucket(location.bucket);
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: location.bucket, Key: location.key }),
    { expiresIn: expiresSec }
  );
}

export async function toReadableS3Url(
  storedUrl: string,
  expiresSec = 900,
  options?: { allowAnyS3Host?: boolean }
): Promise<string> {
  const location = locationForSigning(storedUrl, options);
  if (!location) {
    return storedUrl;
  }
  const resolved = await resolveLegacyPlusKey(
    storedUrl,
    location,
    lookupObject
  );
  return signS3Location(resolved, expiresSec);
}
