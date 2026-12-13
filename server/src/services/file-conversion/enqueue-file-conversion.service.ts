import { fileConversionQueue } from "../../queues/file-conversion.queue-worker";
import { toBullJobId } from "../../queues/utils/bull-job-id.util";
import { fingerprintHash } from "../../utils/fingerprint-hash.util";

import { normalizeUrlForDedupe } from "../../utils/normalize-url-for-dedupe.util";
import { isWordUpload } from "./convert-upload-to-pdf.service";

function buildConversionDedupKey(fileUrl: string): string {
  const hash = fingerprintHash(
    String(normalizeUrlForDedupe(fileUrl) ?? fileUrl)
  );
  return `file-convert:${hash}`;
}

export async function enqueueFileConversion(
  fileUrl: string
): Promise<{ enqueued: boolean }> {
  if (!isWordUpload(fileUrl)) {
    return { enqueued: false };
  }
  const dedupKey = buildConversionDedupKey(fileUrl);
  await fileConversionQueue.add(
    "convert-to-pdf",
    { fileUrl },
    { jobId: toBullJobId(dedupKey) }
  );

  return { enqueued: true };
}
