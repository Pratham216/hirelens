import type { ColumnFiltersState } from "@tanstack/react-table";
import { CANDIDATE_TYPES } from "@/constants/candidate-filter-options.constants";
import type { AllFilters } from "@/types/candidate";

export function buildCandidateColumnFilters(
  filters: AllFilters
): ColumnFiltersState {
  const entries: Array<{ id: string; value: unknown; isActive: boolean }> = [
    {
      id: "Name",
      value: filters.searchTerm,
      isActive: Boolean(filters.searchTerm),
    },
    {
      id: "HiringStage",
      value: filters.selectedStages,
      isActive: filters.selectedStages.length > 0,
    },
    {
      id: "Source",
      value: filters.locationFilter,
      isActive:
        Array.isArray(filters.locationFilter) &&
        filters.locationFilter.length > 0 &&
        !filters.locationFilter.includes(CANDIDATE_TYPES.ALL_CANDIDATES),
    },
    {
      id: "DateApplied",
      value: filters.dateRange,
      isActive: Boolean(filters.dateRange.from && filters.dateRange.to),
    },
    {
      id: "Location",
      value: filters.location,
      isActive: filters.location.length > 0,
    },
    {
      id: "Gender",
      value: filters.gender,
      isActive: filters.gender.length > 0,
    },
    {
      id: "NoticePeriod",
      value: filters.noticePeriod,
      isActive: Boolean(filters.noticePeriod?.length),
    },
    {
      id: "Experience",
      value: filters.experience,
      isActive: Boolean(
        filters.experience && (filters.experience.min || filters.experience.max)
      ),
    },
    {
      id: "ExpectedSalary",
      value: filters.expectedSalary,
      isActive: Boolean(
        filters.expectedSalary &&
          (filters.expectedSalary.min || filters.expectedSalary.max)
      ),
    },
    {
      id: "CurrentSalary",
      value: filters.currentSalary,
      isActive: Boolean(
        filters.currentSalary &&
          (filters.currentSalary.min || filters.currentSalary.max)
      ),
    },
    {
      id: "CollegeTier",
      value: filters.collegeTier,
      isActive: Boolean(filters.collegeTier?.length),
    },
    {
      id: "aiInterviewScore",
      value: filters.aiInterviewScore,
      isActive: Boolean(filters.aiInterviewScore),
    },
    {
      id: "CustomFilters",
      value: filters.customFilters,
      isActive: Boolean(filters.customFilters?.length),
    },
  ];

  return entries
    .filter((e) => e.isActive)
    .map((e) => ({ id: e.id, value: e.value }));
}
