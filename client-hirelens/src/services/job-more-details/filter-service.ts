import { FILTER_DEFAULTS } from "@/constants/job-filter-defaults.constants";
import type { AllFilters } from "@/types/candidate";
import type { JobDetails } from "@/types/job";

export interface FilterConstructionInput {
  jobDetails: JobDetails | null;
  baseFilters?: Partial<AllFilters>;
}

export const computeFilterVisibility = (_jobDetails: JobDetails | null) => ({
  showNoticePeriodFilter: false,
  showExperienceFilter: true,
  showExpectedSalaryFilter: false,
  showCurrentSalaryFilter: false,
  showCollegeTierFilter: false,
  showLocationFilter: false,
});

export const createInitialFilters = (
  jobDetails: JobDetails | null
): AllFilters => ({
  ...FILTER_DEFAULTS,
  filterVisibility: computeFilterVisibility(jobDetails),
});

export const constructFilters = (
  input: FilterConstructionInput
): AllFilters => {
  const { jobDetails, baseFilters = {} } = input;

  const defaultFilters = createInitialFilters(jobDetails);

  return {
    ...defaultFilters,
    ...baseFilters,
    filterVisibility: computeFilterVisibility(jobDetails),
  };
};
