import { findDerivedFileBySourceKey } from "@queries/derived-file.queries";
import { getEnv } from "@utils/runtime-config.util";
import { isSafeFetchUrl } from "../../utils/assert-safe-fetch-url.util";
import { extractS3SourceLocation, parseS3Url } from "../../utils/s3-url.util";
import {
  resolveExistingS3Location,
  signS3Location,
} from "../aws-s3/presigned-get.util";
import { isWordUpload } from "../file-conversion/convert-upload-to-pdf.service";

type FileConversionState = "ready" | "processing" | "failed" | "not-needed";

export interface FileViewLink {
  url: string;
  kind: "derived-pdf" | "original";
  conversion: FileConversionState;
}

function publicUrlForKey(key: string): string {
  const bucket = getEnv("S3_BUCKET_NAME");
  const region = getEnv("AWS_REGION") || "ap-south-1";
  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
}

async function signIfPresent(
  fileUrl: string
): Promise<{ url: string; found: boolean }> {
  const location = await resolveExistingS3Location(fileUrl);
  if (!location) {
    return { url: fileUrl, found: false };
  }
  return { url: await signS3Location(location), found: true };
}

async function resolveWordViewLink(
  fileUrl: string,
  sourceKey: string
): Promise<FileViewLink | null> {
  const derived = sourceKey
    ? await findDerivedFileBySourceKey(sourceKey)
    : null;

  if (derived?.status === "ready" && derived.derivedKey) {
    const derivedUrl = publicUrlForKey(derived.derivedKey);
    const signedDerived = await signIfPresent(derivedUrl);
    if (signedDerived.found) {
      return {
        url: signedDerived.url,
        kind: "derived-pdf",
        conversion: "ready",
      };
    }
  }

  if (derived?.status === "converting") {
    const original = await signIfPresent(fileUrl);
    return {
      url: original.url,
      kind: "original",
      conversion: original.found ? "processing" : "failed",
    };
  }

  return null;
}

export async function resolveFileViewLink(
  fileUrl: string
): Promise<FileViewLink> {
  if (!isSafeFetchUrl(fileUrl)) {
    return { url: fileUrl, kind: "original", conversion: "failed" };
  }

  const sourceKey =
    extractS3SourceLocation(fileUrl)?.key ?? parseS3Url(fileUrl)?.key ?? "";

  if (isWordUpload(fileUrl)) {
    const wordLink = await resolveWordViewLink(fileUrl, sourceKey);
    if (wordLink) {
      return wordLink;
    }
  }

  const original = await signIfPresent(fileUrl);
  return {
    url: original.url,
    kind: "original",
    conversion: original.found ? "not-needed" : "failed",
  };
}
