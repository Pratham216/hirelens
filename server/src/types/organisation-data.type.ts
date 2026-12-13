export interface OrganisationData {
  profileId?: string | null;
  organization_name?: string | null;
  foundedIn?: string | null;
  companySize?: string | null;
  profilePicture?: string | null;
  bannerImage?: string | null;
  linkedIn?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  description?: string | null;
  website?: string | null;
  organizationProfiles?: OrganisationData[] | null;
}
