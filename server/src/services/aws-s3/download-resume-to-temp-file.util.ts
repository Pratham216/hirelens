import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { isSafeFetchUrl } from "../../utils/assert-safe-fetch-url.util";
import { fetchUrlToBuffer } from "../external/adapters/http-download.adapter";

import { resolveSignedUrl, signS3UrlsCached } from "./sign-s3-urls.util";

export interface DownloadedResume {
  tempFilePath: string;
  ext: string;

  contentHash: string;
}

function determineFileExtension(
  fileUrl: string,
  headers: Record<string, string>
): string {
  const urlObj = new URL(fileUrl);
  const ext = path.extname(urlObj.pathname).toLowerCase();
  if (ext) {
    return ext;
  }
  const contentType = headers["content-type"] || "";
  if (contentType.includes("pdf")) {
    return ".pdf";
  }
  if (contentType.includes("officedocument") || contentType.includes("word")) {
    return ".docx";
  }
  return ".pdf";
}

export async function downloadResumeToTempFile(
  fileUrl: string,
  outerSignal?: AbortSignal
): Promise<DownloadedResume | null> {
  if (!isSafeFetchUrl(fileUrl)) {
    return null;
  }
  const signed = await signS3UrlsCached([fileUrl]);
  const readableUrl = resolveSignedUrl(signed, fileUrl) ?? fileUrl;

  const payload = await fetchUrlToBuffer(readableUrl, 60_000, outerSignal);
  if (!payload) {
    return null;
  }
  const buffer = payload.data;

  const ext = determineFileExtension(fileUrl, payload.headers);

  const tempDir = path.join(process.cwd(), "temp-resumes");
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const tempFilePath = path.join(tempDir, `temp_${randomUUID()}${ext}`);
  fs.writeFileSync(tempFilePath, buffer);

  return {
    tempFilePath,
    ext,
    contentHash: createHash("sha256").update(buffer).digest("hex"),
  };
}

function unlinkBestEffort(filePath: string): void {
  fs.unlinkSync(filePath);
}

function statIfFile(filePath: string): fs.Stats | null {
  const stat = fs.statSync(filePath);
  return stat.isFile() ? stat : null;
}

export function cleanupTempResumeFile(tempFilePath: string): void {
  unlinkBestEffort(tempFilePath);
}

const STALE_TEMP_RESUME_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function sweepStaleTempResumeFiles(
  maxAgeMs: number = STALE_TEMP_RESUME_MAX_AGE_MS
): void {
  const tempDir = path.join(process.cwd(), "temp-resumes");
  if (!fs.existsSync(tempDir)) {
    return;
  }
  const cutoff = Date.now() - maxAgeMs;
  for (const entry of fs.readdirSync(tempDir)) {
    const fullPath = path.join(tempDir, entry);
    const stat = statIfFile(fullPath);
    if (stat && stat.mtimeMs < cutoff) {
      unlinkBestEffort(fullPath);
    }
  }
}
