import { buildAgencySlug } from "./build-agency-slug.util";
import { extractDomain } from "./build-client-credentials.util";

const DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

export type CompanyWebsiteValidation =
  | { ok: true; website: string; domain: string }
  | { ok: false; reason: string };

export function validateCompanyWebsite(
  raw: string | null | undefined
): CompanyWebsiteValidation {
  const website = (raw ?? "").trim();
  if (!website) {
    return { ok: false, reason: "Enter a website or domain" };
  }
  const domain = extractDomain(website, "");
  if (domain.length > 253 || !DOMAIN_PATTERN.test(domain)) {
    return { ok: false, reason: `"${website}" is not a valid domain` };
  }
  return { ok: true, website, domain };
}

const compact = (value: string): string =>
  buildAgencySlug(value).replace(/-/g, "");

export function rewriteClientLoginDomain(
  email: string,
  orgSlug: string | null,
  oldDomain: string,
  newDomain: string
): string | null {
  const at = email.lastIndexOf("@");
  if (!orgSlug || at <= 0 || at === email.length - 1) {
    return null;
  }
  const local = email.slice(0, at).trim().toLowerCase();
  const domain = email
    .slice(at + 1)
    .trim()
    .toLowerCase();
  if (local !== buildAgencySlug(local) || compact(local) !== compact(orgSlug)) {
    return null;
  }
  if (domain !== oldDomain.toLowerCase() || domain === newDomain) {
    return null;
  }
  return `${local}@${newDomain}`;
}
