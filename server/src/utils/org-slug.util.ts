import { buildAgencySlug } from "./build-agency-slug.util";

export const RESERVED_ORG_SLUGS = new Set([
  "signin",
  "signup",
  "jobs",
  "api",
  "admin",
  "client",
]);

const ORG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MIN_SLUG_LENGTH = 2;
const MAX_SLUG_LENGTH = 64;

export type OrgSlugValidation =
  | { ok: true; slug: string }
  | { ok: false; reason: string };

export function validateOrgSlug(
  raw: string | null | undefined
): OrgSlugValidation {
  const slug = (raw ?? "").trim().toLowerCase();
  if (slug.length < MIN_SLUG_LENGTH || slug.length > MAX_SLUG_LENGTH) {
    return {
      ok: false,
      reason: `Slug must be ${MIN_SLUG_LENGTH}-${MAX_SLUG_LENGTH} characters`,
    };
  }
  if (!ORG_SLUG_PATTERN.test(slug)) {
    return {
      ok: false,
      reason:
        "Use lowercase letters, numbers and single hyphens; no leading or trailing hyphen",
    };
  }
  if (RESERVED_ORG_SLUGS.has(slug)) {
    return { ok: false, reason: `"${slug}" is reserved` };
  }
  return { ok: true, slug };
}

const compactSlug = (value: string): string =>
  buildAgencySlug(value).replace(/-/g, "");

export function rewriteClientLoginEmail(
  email: string,
  oldSlug: string,
  newSlug: string
): string | null {
  const at = email.lastIndexOf("@");
  if (at <= 0 || at === email.length - 1) {
    return null;
  }
  const local = email.slice(0, at).trim().toLowerCase();
  const domain = email
    .slice(at + 1)
    .trim()
    .toLowerCase();
  const oldCompact = compactSlug(oldSlug);
  if (!(oldCompact && local) || compactSlug(local) !== oldCompact) {
    return null;
  }
  if (local !== buildAgencySlug(local)) {
    return null;
  }
  const next = `${newSlug}@${domain}`;
  return next === email.trim().toLowerCase() ? null : next;
}

export function nextPreviousSlugs(
  previous: string[] | null | undefined,
  oldSlug: string | null,
  newSlug: string
): string[] {
  const list = (previous ?? []).filter((slug) => slug && slug !== newSlug);
  if (oldSlug && oldSlug !== newSlug && !list.includes(oldSlug)) {
    list.push(oldSlug);
  }
  return list;
}
