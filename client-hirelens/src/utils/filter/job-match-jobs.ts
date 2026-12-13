import type { JobForImport } from "@/types/job-more-details";

function getUniqueJobsCompanies(allJobs: JobForImport[]): Set<string> {
  const uniqueFromJobs = new Set<string>();
  for (const j of allJobs) {
    if (j.organizationProfileName) {
      uniqueFromJobs.add(j.organizationProfileName.trim());
    }
  }
  return uniqueFromJobs;
}
function buildOrderedProfilesList(
  profileData:
    | {
        organizationProfiles?: { organization_name?: string }[];
        organization_name?: string;
      }
    | null
    | undefined,
  userData: { organization?: string } | null | undefined
): string[] {
  const orderedProfiles = profileData?.organizationProfiles
    ? profileData.organizationProfiles
        .map((p) => p.organization_name?.trim())
        .filter((name): name is string => !!name)
    : [];

  const mainOrg =
    profileData?.organization_name || userData?.organization || "";
  if (mainOrg && !orderedProfiles.includes(mainOrg)) {
    orderedProfiles.unshift(mainOrg);
  }
  return orderedProfiles;
}
export function buildCompaniesList(
  allJobs: JobForImport[],
  profileData:
    | {
        organizationProfiles?: { organization_name?: string }[];
        organization_name?: string;
      }
    | null
    | undefined,
  userData: { organization?: string } | null | undefined
): string[] {
  const uniqueFromJobs = getUniqueJobsCompanies(allJobs);
  const orderedProfiles = buildOrderedProfilesList(profileData, userData);
  const result: string[] = [];

  for (const org of orderedProfiles) {
    let foundMatch = "";
    for (const comp of uniqueFromJobs) {
      if (comp.toLowerCase() === org.toLowerCase()) {
        foundMatch = comp;
        break;
      }
    }
    if (foundMatch) {
      result.push(foundMatch);
      uniqueFromJobs.delete(foundMatch);
    }
  }

  const remaining = Array.from(uniqueFromJobs).sort();
  result.push(...remaining);

  return result;
}
export function formatJobCountLabelText(params: {
  isLoadingJobs: boolean;
  allJobsLength: number;
  jobsLength: number;
  search: string;
  locationFilter: string[];
  companyFilter: string[];
  sourcingFilter: string[];
}): string | null {
  const {
    isLoadingJobs,
    allJobsLength,
    jobsLength,
    search,
    locationFilter,
    companyFilter,
    sourcingFilter,
  } = params;
  if (isLoadingJobs || allJobsLength <= 0) {
    return null;
  }

  const trimmed = search.trim();
  const hasActiveFilter =
    Boolean(trimmed) ||
    locationFilter.length > 0 ||
    companyFilter.length > 0 ||
    sourcingFilter.length > 0;

  if (hasActiveFilter && jobsLength !== allJobsLength) {
    return `${jobsLength} of ${allJobsLength} job${
      allJobsLength === 1 ? "" : "s"
    } match`;
  }

  return `${allJobsLength} job${allJobsLength === 1 ? "" : "s"} found`;
}
export function getEmptyJobsText(
  search: string,
  locationFilter: string[],
  companyFilter: string[],
  sourcingFilter: string[]
): string {
  return search.trim() ||
    locationFilter.length > 0 ||
    companyFilter.length > 0 ||
    sourcingFilter.length > 0
    ? "No jobs match your search or filters."
    : "No other jobs found.";
}
function matchesSearchTerm(job: JobForImport, search: string): boolean {
  if (!search.trim()) {
    return true;
  }
  const s = search.toLowerCase();
  return (
    job.job_title.toLowerCase().includes(s) ||
    (job.job_code?.toLowerCase().includes(s) ?? false)
  );
}
function matchesLocations(
  job: JobForImport,
  locationFilter: string[]
): boolean {
  if (locationFilter.length === 0) {
    return true;
  }
  const jobLocs = job.job_location
    ? job.job_location.split(",").map((l) => l.trim().toLowerCase())
    : [];
  return jobLocs.some((loc) => locationFilter.includes(loc));
}
function matchesCompanies(job: JobForImport, companyFilter: string[]): boolean {
  if (companyFilter.length === 0) {
    return true;
  }
  return companyFilter.some(
    (c) => c.toLowerCase() === job.organizationProfileName?.trim().toLowerCase()
  );
}
function matchesSourcing(job: JobForImport, sourcingFilter: string[]): boolean {
  if (sourcingFilter.length === 0) {
    return true;
  }
  const ownerId = job.sourcedBy?.userId;
  return Boolean(ownerId && sourcingFilter.includes(ownerId));
}
export function jobMatchesFilters(
  job: JobForImport,
  search: string,
  locationFilter: string[],
  companyFilter: string[],
  sourcingFilter: string[],
  excludeLocation: boolean,
  excludeCompany: boolean,
  excludeSourcing = false
): boolean {
  if (!matchesSearchTerm(job, search)) {
    return false;
  }
  if (!(excludeLocation || matchesLocations(job, locationFilter))) {
    return false;
  }
  if (!(excludeCompany || matchesCompanies(job, companyFilter))) {
    return false;
  }
  if (!(excludeSourcing || matchesSourcing(job, sourcingFilter))) {
    return false;
  }
  return true;
}
