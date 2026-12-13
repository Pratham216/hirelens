const HTTP_PROTOCOL_REGEX = /^https?:\/\//i;
const WWW_PREFIX_REGEX = /^www\./i;

export function extractDomainFromUrl(
  url: string | null | undefined
): string | null {
  if (!url) {
    return null;
  }
  const candidate = url.startsWith("http") ? url : `https://${url}`;
  if (URL.canParse(candidate)) {
    const parsed = new URL(candidate);
    let host = parsed.hostname.toLowerCase();
    if (host.startsWith("www.")) {
      host = host.slice(4);
    }
    return host;
  }
  const cleaned = url
    .replace(HTTP_PROTOCOL_REGEX, "")
    .replace(WWW_PREFIX_REGEX, "")
    .split("/")[0];
  return cleaned.trim() || null;
}

const LINKEDIN_COMPANY_PATH_MARKER = "linkedin.com/company/";

export function isLinkedInHost(domain: string | null | undefined): boolean {
  if (!domain) {
    return false;
  }
  const host = domain.toLowerCase();
  return host === "linkedin.com" || host.endsWith(".linkedin.com");
}

export function extractLinkedinSlug(input: string): string {
  const trimmed = input.trim();
  const markerIndex = trimmed
    .toLowerCase()
    .indexOf(LINKEDIN_COMPANY_PATH_MARKER);
  if (markerIndex >= 0) {
    const slugWithRest = trimmed.slice(
      markerIndex + LINKEDIN_COMPANY_PATH_MARKER.length
    );
    return slugWithRest.split("/")[0].split("?")[0];
  }
  return trimmed;
}

export function normalizeProfileName(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

export function normalizeProfileSlug(
  slug: unknown,
  companyLinkedin: unknown,
  linkedIn: unknown
): string {
  return (
    String(slug ?? "") ||
    extractLinkedinSlug(String(companyLinkedin || linkedIn || "")) ||
    ""
  ).toLowerCase();
}

export function isNameOrSlugMatch(
  name: string,
  existingName: string,
  slug: string,
  existingSlug: string
): boolean {
  return Boolean(
    (name && existingName && name === existingName) ||
      (slug && existingSlug && slug === existingSlug)
  );
}
