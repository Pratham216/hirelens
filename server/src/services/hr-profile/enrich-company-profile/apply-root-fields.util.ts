import { randomUUID } from "node:crypto";
import type { EnrichedCompanyFields } from "./field-mapping.util";

export interface MutableOrganisationDoc {
  organization_name?: unknown;
  website?: unknown;
  linkedIn?: unknown;
  companyLinkedin?: unknown;
  description?: unknown;
  industry?: unknown;
  companySize?: unknown;
  foundedIn?: unknown;
  headquarters?: unknown;
  facebook?: unknown;
  instagram?: unknown;
  profilePicture?: unknown;
  organizationProfiles: Array<{
    organization_name?: unknown;
    profileId?: string | null;
  }>;
  set: (path: string, value: unknown) => void;
  get: (path: string) => unknown;
  markModified: (path: string) => void;
}

export function ensureProfileSlot(
  org: MutableOrganisationDoc,
  targetProfileIndex: number,
  companyName: string
): void {
  if (!Array.isArray(org.organizationProfiles)) {
    org.set("organizationProfiles", []);
  }

  while (org.organizationProfiles.length <= targetProfileIndex) {
    org.organizationProfiles.push({
      profileId: randomUUID(),
      organization_name:
        companyName || `Company Profile ${org.organizationProfiles.length + 1}`,
    });
  }
}

const DIRECT_COPY_KEYS = [
  "website",
  "description",
  "industry",
  "companySize",
  "foundedIn",
  "headquarters",
  "facebook",
  "instagram",
  "profilePicture",
] as const;

export function applyRootProfileFields(
  org: MutableOrganisationDoc,
  fields: EnrichedCompanyFields,
  targetProfileIndex: number,
  allowRename = true
): void {
  if (
    targetProfileIndex !== 0 &&
    fields.companyName !== org.organization_name
  ) {
    return;
  }
  if (fields.companyName && allowRename) {
    org.organization_name = fields.companyName;
  }
  for (const key of DIRECT_COPY_KEYS) {
    const value = fields[key];
    if (value) {
      org[key] = value;
    }
  }
  if (fields.linkedinUrl) {
    org.linkedIn = fields.linkedinUrl;
    org.companyLinkedin = fields.linkedinUrl;
  }
}
