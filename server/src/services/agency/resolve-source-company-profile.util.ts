import { findOrganisationLeanById } from "@queries/organisation.queries";
import type { OrganisationProfileFields } from "../../types/organisation-profile-fields.type";

const normalizeName = (name: string | null | undefined): string =>
  (name || "").trim().toLowerCase();

export const resolveSourceCompanyProfile = async (
  organisationId: unknown,
  _organizationProfileIndex?: number | null,
  organizationProfileName?: string | null,
  organizationProfileId?: string | null
): Promise<OrganisationProfileFields | null> => {
  if (!organisationId) {
    return null;
  }

  const organisation = await findOrganisationLeanById(organisationId);
  if (!organisation) {
    return null;
  }

  const profiles = Array.isArray(organisation.organizationProfiles)
    ? organisation.organizationProfiles
    : [];
  if (organizationProfileId) {
    return (
      profiles.find((profile) => profile.profileId === organizationProfileId) ||
      null
    );
  }
  const name =
    organizationProfileName?.trim() || organisation.organization_name?.trim();
  if (name) {
    const matches = profiles.filter(
      (profile) =>
        normalizeName(profile.organization_name) === normalizeName(name)
    );
    if (matches.length === 1) {
      return matches[0] as OrganisationProfileFields;
    }
    if (organizationProfileName || matches.length > 1) {
      return null;
    }
  }

  return {
    organization_name: organisation.organization_name,
    website: organisation.website,
    linkedIn: organisation.linkedIn,
    instagram: organisation.instagram,
    facebook: organisation.facebook,
    companyLinkedin: organisation.companyLinkedin,
    description: organisation.description,
    industry: organisation.industry,
    companySize: organisation.companySize,
    foundedIn: organisation.foundedIn,
    headquarters: organisation.headquarters,
    bannerImage: organisation.bannerImage,
    profilePicture: organisation.profilePicture,
    primaryColor: organisation.primaryColor,
    secondaryColor: organisation.secondaryColor,
  };
};
