export interface CompanyProfileData {
  organization_name: string;
  primaryColor?: string;
  secondaryColor?: string;
  website?: string;
  linkedIn?: string;
  instagram?: string;
  facebook?: string;
  description?: string;
  industry?: string;
  companySize?: string;
  foundedIn?: number | string;
  headquarters?: string;
  bannerImage?: string | null;
  profilePicture?: string | null;
  bannerImg?: string;
  displayImg?: string;
  organizationProfiles?: CompanyProfileTab[];
  activeProfileIndex?: number;
  activeProfileExists?: boolean;
}

export interface CompanyProfileTab {
  profileId?: string | null;
  organization_name?: string;
  primaryColor?: string;
  secondaryColor?: string;
  website?: string;
  linkedIn?: string;
  instagram?: string;
  facebook?: string;
  description?: string;
  industry?: string;
  companySize?: string;
  foundedIn?: number | string;
  headquarters?: string;
  bannerImage?: string | null;
  profilePicture?: string | null;
  bannerImg?: string;
  displayImg?: string;
}

export interface CompanyProfileApiResponse {
  data: CompanyProfileData;
}

