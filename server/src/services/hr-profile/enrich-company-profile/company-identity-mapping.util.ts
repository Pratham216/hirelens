import type { PearchCompany } from "../../external/schemas/pearch.schema";
import { mapToCompanySizeOption } from "./company-size-mapping.util";

export function extractCompanyName(
  pearchData: PearchCompany,
  orgName: string | undefined,
  slug: string,
  isRootProfile: boolean
): string {
  return (
    pearchData.name ||
    pearchData.company_name ||
    (isRootProfile ? orgName : null) ||
    slug
  );
}

export function extractWebsiteUrl(
  pearchData: PearchCompany,
  orgWebsite: string | undefined,
  slug: string,
  isRootProfile: boolean
): string | null {
  return (
    pearchData.website ||
    pearchData.website_url ||
    (isRootProfile ? orgWebsite : null) ||
    (slug ? `https://www.${slug}.com` : null)
  );
}

export function extractLinkedinUrl(
  pearchData: PearchCompany,
  orgLinkedin: string | undefined,
  slug: string,
  isRootProfile: boolean
): string | null {
  if (pearchData.linkedin_url) {
    return pearchData.linkedin_url;
  }
  if (slug) {
    return `https://www.linkedin.com/company/${slug}`;
  }
  if (isRootProfile) {
    return orgLinkedin || null;
  }
  return null;
}

export function extractCompanyDescription(
  pearchData: PearchCompany,
  orgDesc: string | undefined,
  isRootProfile: boolean
): string | null {
  return (
    pearchData.description_full ||
    pearchData.description ||
    pearchData.about ||
    (isRootProfile ? orgDesc : null) ||
    null
  );
}

export function extractFoundedIn(
  pearchData: PearchCompany,
  orgFoundedIn: string | undefined,
  isRootProfile: boolean
): string | null {
  const year = pearchData.founded_in ?? pearchData.founded_year;
  if (year) {
    return String(year);
  }
  if (isRootProfile) {
    return orgFoundedIn || null;
  }
  return null;
}

export function extractCompanySizeOption(
  pearchData: PearchCompany,
  orgSize: string | undefined,
  isRootProfile: boolean
): string | null {
  const rawSize =
    pearchData.num_employees_range ??
    pearchData.num_employees_actual ??
    pearchData.num_employees ??
    pearchData.employee_count_range ??
    pearchData.employee_count ??
    pearchData.employee_count_exact ??
    undefined;
  const mappedSize = mapToCompanySizeOption(rawSize);
  if (mappedSize) {
    return mappedSize;
  }
  if (rawSize) {
    return `${rawSize} Employees`;
  }
  return isRootProfile ? orgSize || null : null;
}

export function extractProfilePicture(
  pearchData: PearchCompany,
  orgPic: string | undefined,
  _website: string | null,
  _companyLinkedinInput: string,
  _slug: string,
  isRootProfile: boolean
): string | null {
  const profilePicture =
    pearchData.icon ||
    pearchData.logo_url ||
    pearchData.logo ||
    (isRootProfile ? orgPic : null) ||
    null;
  return profilePicture;
}
