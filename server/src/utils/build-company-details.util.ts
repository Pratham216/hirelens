import type { OrganisationData } from "../types/organisation-data.type";
import { sanitizeCompanyName } from "./sanitize-company-name.util";

function orgField(
  isSyntheticOrg: boolean,
  value: string | null | undefined
): string {
  if (isSyntheticOrg) {
    return "";
  }
  return value || "";
}

export const buildCompanyDetails = (
  org: OrganisationData | null,
  jobCode?: string | null,
  viewCount?: number,
  applicationCount?: number
) => {
  const companyName = sanitizeCompanyName(org?.organization_name);
  const isSyntheticOrg = !companyName;

  return {
    company_name: companyName,
    founding_year: orgField(isSyntheticOrg, org?.foundedIn),
    employee_count: orgField(isSyntheticOrg, org?.companySize),
    profilePicture: orgField(isSyntheticOrg, org?.profilePicture),
    bannerImage: orgField(isSyntheticOrg, org?.bannerImage),
    applied_applications: applicationCount || 0,
    linkedIn: orgField(isSyntheticOrg, org?.linkedIn),
    facebook: orgField(isSyntheticOrg, org?.facebook),
    instagram: orgField(isSyntheticOrg, org?.instagram),
    description: orgField(isSyntheticOrg, org?.description),
    job_code: jobCode,
    view_count: viewCount || 0,
    website: orgField(isSyntheticOrg, org?.website),
  };
};
