const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const PRIVATE_10_REGEX = /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
const PRIVATE_192_REGEX = /^192\.168\.\d{1,3}\.\d{1,3}$/;
const PRIVATE_172_REGEX = /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/;

function isPrivateHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (LOOPBACK_HOSTS.has(host) || host.endsWith(".local")) {
    return true;
  }
  if (PRIVATE_10_REGEX.test(host)) {
    return true;
  }
  if (PRIVATE_192_REGEX.test(host)) {
    return true;
  }
  if (PRIVATE_172_REGEX.test(host)) {
    return true;
  }
  return false;
}

export function canUseGoogleDocsViewer(fileUrl: string): boolean {
  try {
    const parsed = new URL(fileUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    return !isPrivateHostname(parsed.hostname);
  } catch {
    return false;
  }
}

export function buildGoogleDocsViewerUrl(
  fileUrl: string,
  embedded = true
): string {
  const params = new URLSearchParams({ url: fileUrl });
  if (embedded) {
    params.set("embedded", "true");
  }
  return `https://docs.google.com/gview?${params.toString()}`;
}
