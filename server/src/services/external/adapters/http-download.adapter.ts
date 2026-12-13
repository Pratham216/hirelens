import axios from "axios";
import { isSafeFetchUrl } from "../../../utils/assert-safe-fetch-url.util";
import { logVendorCall } from "../../../utils/request-verbose.util";

export interface DownloadedUrlPayload {
  data: Buffer;
  headers: Record<string, string>;
}

export async function fetchUrlToBuffer(
  url: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<DownloadedUrlPayload | null> {
  if (!isSafeFetchUrl(url)) {
    return null;
  }
  const start = Date.now();
  let status = "error";
  try {
    const response = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: timeoutMs,
      ...(signal ? { signal } : {}),
    });
    status = "ok";
    if (!response.data) {
      return null;
    }
    return {
      data: Buffer.from(response.data),
      headers: (response.headers ?? {}) as Record<string, string>,
    };
  } finally {
    logVendorCall({
      vendor: "http",
      operation: "fetch-buffer",
      durationMs: Date.now() - start,
      status,
    });
  }
}

