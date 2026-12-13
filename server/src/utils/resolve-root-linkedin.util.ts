const URL_PROTOCOL_REGEX = /^https?:\/\//i;

function normalizeUrl(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  return URL_PROTOCOL_REGEX.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function firstLinkedinUrl(...candidates: unknown[]): string | null {
  for (const candidate of candidates) {
    const normalized = normalizeUrl(candidate);
    if (normalized) {
      return normalized;
    }
  }
  return null;
}

export interface ParsedResumeLinkedinSources {
  resume?: {
    Weblinks?: { LinkedIn?: unknown; Linkedin?: unknown } | null;
    About?: { Linkedin?: unknown } | null;
  } | null;
  About?: { Linkedin?: unknown } | null;
  Weblinks?: { LinkedIn?: unknown; Linkedin?: unknown } | null;
}

export function linkedinFromParsedResume(
  parsed: ParsedResumeLinkedinSources | null | undefined
): string | null {
  if (!parsed) {
    return null;
  }
  return firstLinkedinUrl(
    parsed.resume?.Weblinks?.LinkedIn,
    parsed.resume?.Weblinks?.Linkedin,
    parsed.resume?.About?.Linkedin,
    parsed.Weblinks?.LinkedIn,
    parsed.Weblinks?.Linkedin,
    parsed.About?.Linkedin
  );
}

export function linkedinFromProfileDetails(
  details: Record<string, unknown> | null | undefined
): string | null {
  if (!details) {
    return null;
  }
  return firstLinkedinUrl(
    details.linkedin_url,
    details.linkedinUrl,
    details.linkedin,
    details.linkedIn
  );
}
