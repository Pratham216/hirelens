import { CANDIDATE_TYPES } from "@/constants/candidate-filter-options.constants";
import type {
  ImportSourcingOption,
  JobForImport,
} from "@/types/job-more-details";
import { jobMatchesFilters } from "@/utils/filter/job-match-jobs";

export function computeLocationCounts(
  allJobs: JobForImport[],
  locations: string[],
  search: string,
  locationFilter: string[],
  companyFilter: string[],
  sourcingFilter: string[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const loc of locations) {
    counts[loc] = allJobs.filter((job) => {
      const jobLocs = job.job_location
        ? job.job_location.split(",").map((l) => l.trim().toLowerCase())
        : [];
      const matchesLocation = jobLocs.includes(loc.toLowerCase());
      const otherFiltersMatch = jobMatchesFilters(
        job,
        search,
        locationFilter,
        companyFilter,
        sourcingFilter,
        true,
        false,
        false
      );
      return matchesLocation && otherFiltersMatch;
    }).length;
  }
  return counts;
}
export function computeCompanyCounts(
  allJobs: JobForImport[],
  companies: string[],
  search: string,
  locationFilter: string[],
  companyFilter: string[],
  sourcingFilter: string[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const comp of companies) {
    counts[comp] = allJobs.filter((job) => {
      const matchesCompany =
        job.organizationProfileName?.trim().toLowerCase() ===
        comp.toLowerCase();
      const otherFiltersMatch = jobMatchesFilters(
        job,
        search,
        locationFilter,
        companyFilter,
        sourcingFilter,
        false,
        true,
        false
      );
      return matchesCompany && otherFiltersMatch;
    }).length;
  }
  return counts;
}
export function computeSourcingCounts(
  allJobs: JobForImport[],
  sourcingOptions: ImportSourcingOption[],
  search: string,
  locationFilter: string[],
  companyFilter: string[],
  sourcingFilter: string[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const option of sourcingOptions) {
    counts[option.userId] = allJobs.filter((job) => {
      if (job.sourcedBy?.userId !== option.userId) {
        return false;
      }
      return jobMatchesFilters(
        job,
        search,
        locationFilter,
        companyFilter,
        sourcingFilter,
        false,
        false,
        true
      );
    }).length;
  }
  return counts;
}
export function calculateCandidateTypeCounts(
  facets: { types?: Array<{ _id: string; count: number }> } | undefined,
  metaTotal: number | undefined
): Record<string, number> {
  const counts: Record<string, number> = {
    [CANDIDATE_TYPES.ALL_CANDIDATES]: metaTotal ?? 0,
    [CANDIDATE_TYPES.INCOMING_LEADS]: 0,
    [CANDIDATE_TYPES.UPLOADED]: 0,
    [CANDIDATE_TYPES.IMPORTED]: 0,
    [CANDIDATE_TYPES.NEW]: 0,
  };

  if (!facets?.types) {
    return counts;
  }

  for (const item of facets.types) {
    if (item._id === "Uploaded") {
      counts[CANDIDATE_TYPES.UPLOADED] = item.count;
    } else if (item._id === "Imported") {
      counts[CANDIDATE_TYPES.IMPORTED] = item.count;
    } else if (item._id === "Incoming Leads") {
      counts[CANDIDATE_TYPES.INCOMING_LEADS] = item.count;
    } else if (item._id === "New") {
      counts[CANDIDATE_TYPES.NEW] = item.count;
    }
  }

  const globalTotal =
    (counts[CANDIDATE_TYPES.INCOMING_LEADS] || 0) +
    (counts[CANDIDATE_TYPES.UPLOADED] || 0) +
    (counts[CANDIDATE_TYPES.IMPORTED] || 0);

  if (globalTotal > 0) {
    counts[CANDIDATE_TYPES.ALL_CANDIDATES] = globalTotal;
  }

  return counts;
}
