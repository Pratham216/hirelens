import {
  findDerivedFileBySourceKey,
  markDerivedFileConverting,
  markDerivedFileFailed,
  markDerivedFileReady,
} from "@queries/derived-file.queries";
import { isSafeFetchUrl } from "../../utils/assert-safe-fetch-url.util";

import {
  extractS3ObjectKey,
  extractS3SourceLocation,
} from "../../utils/s3-url.util";
import { uploadBufferToS3 } from "../aws-s3/s3.service";
import {
  resolveSignedUrl,
  signS3UrlsCached,
} from "../aws-s3/sign-s3-urls.util";
import { fetchUrlToBuffer } from "../external/adapters/http-download.adapter";
import { convertAsync } from "../misc-vendor/libre-convert.service";

const FETCH_TIMEOUT_MS = 30_000;

export function isWordUpload(fileUrl: string): boolean {
  const key =
    extractS3SourceLocation(fileUrl)?.key ?? extractS3ObjectKey(fileUrl);
  const name = (key ?? fileUrl).split("?")[0]?.toLowerCase() ?? "";
  return name.endsWith(".doc") || name.endsWith(".docx");
}

function buildDerivedPdfKey(sourceKey: string): string {
  return `derived/${sourceKey}.pdf`;
}

async function fetchSourceBuffer(fileUrl: string): Promise<Buffer | null> {
  if (!isSafeFetchUrl(fileUrl)) {
    return null;
  }
  const signed = await signS3UrlsCached([fileUrl]);
  const readableUrl = resolveSignedUrl(signed, fileUrl) ?? fileUrl;
  const payload = await fetchUrlToBuffer(readableUrl, FETCH_TIMEOUT_MS);
  if (!payload) {
    return null;
  }
  return payload.data;
}

export async function convertUploadToPdf(fileUrl: string): Promise<void> {
  const sourceKey = extractS3SourceLocation(fileUrl)?.key;
  if (!sourceKey) {
    return;
  }

  const existing = await findDerivedFileBySourceKey(sourceKey);
  if (existing?.status === "ready" && existing.derivedKey) {
    return;
  }
  await markDerivedFileConverting(sourceKey);

  const settled = await (async () => {
    const sourceBuffer = await fetchSourceBuffer(fileUrl);
    if (!sourceBuffer) {
      await markDerivedFileFailed(sourceKey, "Blocked or empty source file");
      return;
    }
    const pdfBuffer = await convertAsync(sourceBuffer, ".pdf");
    const derivedKey = buildDerivedPdfKey(sourceKey);
    await uploadBufferToS3(derivedKey, pdfBuffer, "application/pdf");
    await markDerivedFileReady(sourceKey, derivedKey);
  })().then(
    () => ({ ok: true as const }),
    (error: unknown) => ({ ok: false as const, error })
  );
  if (!settled.ok) {
    const error = settled.error;
    const message = error instanceof Error ? error.message : "Unknown error";
    await markDerivedFileFailed(sourceKey, message.slice(0, 500));
    return Promise.reject(error);
  }
}
