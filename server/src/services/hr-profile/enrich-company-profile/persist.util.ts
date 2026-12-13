import type { EnrichedCompanyFields } from "./field-mapping.util";
export function applyFieldsToProfileSubdocument(
  prof: Record<string, unknown>,
  fields: EnrichedCompanyFields
): void {
  const p = prof as Record<string, unknown>;
  p.organization_name = fields.companyName;
  p.website = fields.website;
  p.linkedIn = fields.linkedinUrl;
  p.companyLinkedin = fields.linkedinUrl;
  p.description = fields.description;
  p.industry = fields.industry;
  p.companySize = fields.companySize;
  p.foundedIn = fields.foundedIn;
  p.headquarters = fields.headquarters;
  p.facebook = fields.facebook;
  p.instagram = fields.instagram;
  p.profilePicture = fields.profilePicture;
}
