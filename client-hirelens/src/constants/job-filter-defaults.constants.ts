import type { AllFilters } from "@/types/candidate";

export const FILTER_DEFAULTS: AllFilters = {
  searchTerm: "",
  locationFilter: ["All Candidates"],
  selectedStages: [],
  location: [],
  gender: [],
  dateRange: { from: "", to: "" },
  noticePeriod: undefined,
  experience: undefined,
  expectedSalary: undefined,
  currentSalary: undefined,
  collegeTier: undefined,
  aiInterviewScore: undefined,
  customFilters: undefined,
  filterVisibility: {
    showNoticePeriodFilter: false,
    showExperienceFilter: true,
    showExpectedSalaryFilter: false,
    showCurrentSalaryFilter: false,
    showCollegeTierFilter: false,
    showLocationFilter: false,
  },
};
