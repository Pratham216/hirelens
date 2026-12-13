import type { PearchCompany } from "../../external/schemas/pearch.schema";
import {
  extractCompanyDescription,
  extractCompanyName,
  extractCompanySizeOption,
  extractFoundedIn,
  extractLinkedinUrl,
  extractProfilePicture,
  extractWebsiteUrl,
} from "./company-identity-mapping.util";
import {
  extractHeadquarters,
  extractIndustry,
  extractSocialUrls,
} from "./company-location-social-mapping.util";

export interface EnrichedCompanyFields {
  companyName: string;
  website: string | null;
  linkedinUrl: string | null;
  description: string | null;
  industry: string | null;
  companySize: string | null;
  foundedIn: string | null;
  headquarters: string | null;
  facebook: string | null;
  instagram: string | null;
  profilePicture: string | null;
}

export function computeCompanyFields(
  pearchData: PearchCompany,
  org: Record<string, unknown>,
  slug: string,
  companyLinkedinInput: string,
  isRootProfile: boolean
): EnrichedCompanyFields {
  const o = org as Record<string, string | undefined>;
  const companyName = extractCompanyName(
    pearchData,
    o.organization_name,
    slug,
    isRootProfile
  );
  const website = extractWebsiteUrl(pearchData, o.website, slug, isRootProfile);
  const linkedinUrl = extractLinkedinUrl(
    pearchData,
    o.companyLinkedin,
    slug,
    isRootProfile
  );
  const description = extractCompanyDescription(
    pearchData,
    o.description,
    isRootProfile
  );
  const industry =
    extractIndustry(pearchData) || (isRootProfile ? o.industry || null : null);
  const companySize = extractCompanySizeOption(
    pearchData,
    o.companySize,
    isRootProfile
  );
  const foundedIn = extractFoundedIn(pearchData, o.foundedIn, isRootProfile);
  const headquarters =
    extractHeadquarters(pearchData) ||
    (isRootProfile ? o.headquarters || null : null);
  const social = extractSocialUrls(pearchData);
  const facebook =
    social.facebook || (isRootProfile ? o.facebook || null : null);
  const instagram =
    social.instagram || (isRootProfile ? o.instagram || null : null);
  const profilePicture = extractProfilePicture(
    pearchData,
    o.profilePicture,
    website,
    companyLinkedinInput,
    slug,
    isRootProfile
  );
  return {
    companyName,
    website,
    linkedinUrl,
    description,
    industry,
    companySize,
    foundedIn,
    headquarters,
    facebook,
    instagram,
    profilePicture,
  };
}
