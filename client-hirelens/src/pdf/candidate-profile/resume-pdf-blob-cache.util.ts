const blobByUrl = new Map<string, Blob>();

const MAX_CACHED_BLOBS = 20;

export function getCachedResumePdfBlob(resumeUrl: string): Blob | undefined {
  return blobByUrl.get(resumeUrl);
}

export function setCachedResumePdfBlob(resumeUrl: string, blob: Blob): void {
  if (blobByUrl.has(resumeUrl)) {
    blobByUrl.delete(resumeUrl);
  }
  blobByUrl.set(resumeUrl, blob);

  while (blobByUrl.size > MAX_CACHED_BLOBS) {
    const oldestKey = blobByUrl.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    blobByUrl.delete(oldestKey);
  }
}
