import { CANDIDATE_TYPES } from "@/constants/candidate-filter-options.constants";
import type { AllFilters } from "@/types/candidate";

const FILTER_DISPLAY_MAP: Record<string, string> = {
  searchTerm: "Search",
  selectedStages: "Stages",
  locationFilter: "Candidate Source",
  location: "Location",
  gender: "Gender",
  dateRange: "Date Range",
  noticePeriod: "Notice Period",
  experience: "Experience",
  expectedSalary: "Expected Salary",
  currentSalary: "Current Salary",
  collegeTier: "College Tier",
  aiInterviewScore: "AI Interview Score",
  customFilters: "Custom Filters",
};
export interface AppliedFilter {
  key: string;
  displayText: string;
}
interface FilterEntry {
  key: string;
  isApplied: boolean;
  displayText: string;
}
function isSearchTermApplied(filters: AllFilters): boolean {
  return Boolean(filters.searchTerm);
}
function isSelectedStagesApplied(filters: AllFilters): boolean {
  return filters.selectedStages.length > 0;
}
function isLocationFilterApplied(filters: AllFilters): boolean {
  return (
    Array.isArray(filters.locationFilter) &&
    filters.locationFilter.length > 0 &&
    !filters.locationFilter.includes(CANDIDATE_TYPES.ALL_CANDIDATES)
  );
}
function isLocationApplied(filters: AllFilters): boolean {
  return (
    filters.location.length > 0 && filters.filterVisibility.showLocationFilter
  );
}
function isGenderApplied(filters: AllFilters): boolean {
  return filters.gender.length > 0;
}
function isDateRangeApplied(filters: AllFilters): boolean {
  return Boolean(filters.dateRange.from && filters.dateRange.to);
}
function isNoticePeriodApplied(filters: AllFilters): boolean {
  return (
    Boolean(filters.noticePeriod?.length) &&
    filters.filterVisibility.showNoticePeriodFilter
  );
}
function isExperienceApplied(filters: AllFilters): boolean {
  return (
    Boolean(
      filters.experience && (filters.experience.min || filters.experience.max)
    ) && filters.filterVisibility.showExperienceFilter
  );
}
function isExpectedSalaryApplied(filters: AllFilters): boolean {
  return (
    Boolean(
      filters.expectedSalary &&
        (filters.expectedSalary.min || filters.expectedSalary.max)
    ) && filters.filterVisibility.showExpectedSalaryFilter
  );
}
function isCurrentSalaryApplied(filters: AllFilters): boolean {
  return (
    Boolean(
      filters.currentSalary &&
        (filters.currentSalary.min || filters.currentSalary.max)
    ) && filters.filterVisibility.showCurrentSalaryFilter
  );
}
function isCollegeTierApplied(filters: AllFilters): boolean {
  return (
    Boolean(filters.collegeTier?.length) &&
    filters.filterVisibility.showCollegeTierFilter
  );
}
function isAiInterviewScoreApplied(filters: AllFilters): boolean {
  return Boolean(
    filters.aiInterviewScore &&
      (filters.aiInterviewScore.min ||
        filters.aiInterviewScore.max ||
        filters.aiInterviewScore.pendingOnly)
  );
}
function isCustomFiltersApplied(filters: AllFilters): boolean {
  return Boolean(filters.customFilters?.length);
}
export const getAppliedFilters = (filters: AllFilters): AppliedFilter[] => {
  const entries: FilterEntry[] = [
    {
      key: "searchTerm",
      isApplied: isSearchTermApplied(filters),
      displayText: FILTER_DISPLAY_MAP.searchTerm,
    },
    {
      key: "selectedStages",
      isApplied: isSelectedStagesApplied(filters),
      displayText: FILTER_DISPLAY_MAP.selectedStages,
    },
    {
      key: "locationFilter",
      isApplied: isLocationFilterApplied(filters),
      displayText: FILTER_DISPLAY_MAP.locationFilter,
    },
    {
      key: "location",
      isApplied: isLocationApplied(filters),
      displayText: FILTER_DISPLAY_MAP.location,
    },
    {
      key: "gender",
      isApplied: isGenderApplied(filters),
      displayText: FILTER_DISPLAY_MAP.gender,
    },
    {
      key: "dateRange",
      isApplied: isDateRangeApplied(filters),
      displayText: FILTER_DISPLAY_MAP.dateRange,
    },
    {
      key: "noticePeriod",
      isApplied: isNoticePeriodApplied(filters),
      displayText: FILTER_DISPLAY_MAP.noticePeriod,
    },
    {
      key: "experience",
      isApplied: isExperienceApplied(filters),
      displayText: FILTER_DISPLAY_MAP.experience,
    },
    {
      key: "expectedSalary",
      isApplied: isExpectedSalaryApplied(filters),
      displayText: FILTER_DISPLAY_MAP.expectedSalary,
    },
    {
      key: "currentSalary",
      isApplied: isCurrentSalaryApplied(filters),
      displayText: FILTER_DISPLAY_MAP.currentSalary,
    },
    {
      key: "collegeTier",
      isApplied: isCollegeTierApplied(filters),
      displayText: FILTER_DISPLAY_MAP.collegeTier,
    },
    {
      key: "aiInterviewScore",
      isApplied: isAiInterviewScoreApplied(filters),
      displayText: filters.aiInterviewScore?.pendingOnly
        ? "AI Interview: Not Attempted"
        : FILTER_DISPLAY_MAP.aiInterviewScore,
    },
    {
      key: "customFilters",
      isApplied: isCustomFiltersApplied(filters),
      displayText: FILTER_DISPLAY_MAP.customFilters,
    },
  ];

  return entries
    .filter((entry) => entry.isApplied)
    .map(({ key, displayText }) => ({ key, displayText }));
};
