export const buildAgencySlug = (name: string | null | undefined): string => {
  return (name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
};

const RESERVED_AGENCY_SLUGS = new Set([
  "signin",
  "signup",
  "jobs",
  "api",
  "admin",
  "client",
]);

const PORTAL_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isReservedAgencySlug = (
  slug: string | null | undefined
): boolean => {
  if (!slug) {
    return false;
  }
  return RESERVED_AGENCY_SLUGS.has(slug.trim().toLowerCase());
};

export const isValidPortalSlug = (slug: string | null | undefined): boolean => {
  const normalized = buildAgencySlug(slug);
  return (
    normalized.length > 0 &&
    PORTAL_SLUG_PATTERN.test(normalized) &&
    !isReservedAgencySlug(normalized)
  );
};

export const buildPortalPath = (
  ...segments: Array<string | null | undefined>
): string => {
  const cleaned = segments
    .flatMap((segment) => (segment ?? "").split("/"))
    .map((part) => buildAgencySlug(part))
    .filter(Boolean);
  return `/${cleaned.join("/")}`;
};

