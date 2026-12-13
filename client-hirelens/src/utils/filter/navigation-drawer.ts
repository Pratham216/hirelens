import type { SideDrawerFormData } from "@/schemas/jobs-drawer-form.schema";
import type {
  AllFilters,
  Candidate,
  RightDrawerFilters,
} from "@/types/candidate";
import { getColumnIdForStage } from "@/utils/map/kanban";
export function getNavigationCandidatesForClient(
  clientKanbanCandidates: Candidate[],
  selectedCandidateId: string | null
): Candidate[] {
  if (!selectedCandidateId) {
    return clientKanbanCandidates;
  }
  const selected = clientKanbanCandidates.find(
    (candidate) => candidate._id === selectedCandidateId
  );
  if (!selected) {
    return clientKanbanCandidates;
  }
  const columnId = getColumnIdForStage(selected.stage, selected.stageHistory);
  if (!columnId) {
    return clientKanbanCandidates;
  }
  return clientKanbanCandidates.filter(
    (candidate) =>
      getColumnIdForStage(candidate.stage, candidate.stageHistory) === columnId
  );
}
export function resolveNextCandidateIdAfterAction(params: {
  orderedIdsInColumn: string[];
  actedOnId: string;
}): string | null {
  const { orderedIdsInColumn, actedOnId } = params;
  if (orderedIdsInColumn.length === 0) {
    return null;
  }

  const index = orderedIdsInColumn.indexOf(actedOnId);
  if (index === -1) {
    return orderedIdsInColumn[0] ?? null;
  }
  if (index < orderedIdsInColumn.length - 1) {
    return orderedIdsInColumn[index + 1] ?? null;
  }
  if (index > 0) {
    return orderedIdsInColumn[index - 1] ?? null;
  }
  return null;
}
export interface FilterParams {
  searchTerm: string;
  jobTypeFilter: string[];
  locationFilter: string[];
  companyFilter: string[];
}
function buildBaseFilters(formValues: SideDrawerFormData): RightDrawerFilters {
  const selectedCustom = formValues.customFilters.filter(
    (f) => Array.isArray(f.values) && f.values.length > 0
  );

  return {
    location: formValues.location,
    gender: formValues.gender,
    dateRange: formValues.dateRange,
    aiInterviewScore: formValues.aiInterviewScore,
    customFilters: selectedCustom,
  };
}
function addNoticePeriodFilter(
  result: RightDrawerFilters,
  formValues: SideDrawerFormData,
  visibility: AllFilters["filterVisibility"]
): void {
  if (visibility.showNoticePeriodFilter) {
    result.noticePeriod = formValues.noticePeriod;
  }
}
function addExperienceFilter(
  result: RightDrawerFilters,
  formValues: SideDrawerFormData
): void {
  result.experience = {
    min: formValues.experience.min || "",
    max: formValues.experience.max || "",
  };
}
function addSalaryFilters(
  result: RightDrawerFilters,
  formValues: SideDrawerFormData,
  visibility: AllFilters["filterVisibility"]
): void {
  if (visibility.showExpectedSalaryFilter) {
    result.expectedSalary = {
      min: formValues.expectedSalary.min || "",
      max: formValues.expectedSalary.max || "",
    };
  }

  if (visibility.showCurrentSalaryFilter) {
    result.currentSalary = {
      min: formValues.currentSalary.min || "",
      max: formValues.currentSalary.max || "",
    };
  }
}
function addCollegeTierFilter(
  result: RightDrawerFilters,
  formValues: SideDrawerFormData,
  visibility: AllFilters["filterVisibility"]
): void {
  if (visibility.showCollegeTierFilter) {
    result.collegeTier = formValues.collegeTier;
  }
}
function addOptionalFilters(
  result: RightDrawerFilters,
  formValues: SideDrawerFormData,
  visibility: AllFilters["filterVisibility"]
): void {
  addNoticePeriodFilter(result, formValues, visibility);
  addExperienceFilter(result, formValues);
  addSalaryFilters(result, formValues, visibility);
  addCollegeTierFilter(result, formValues, visibility);
}
export function buildRightDrawerFilters(
  formValues: SideDrawerFormData,
  visibility: AllFilters["filterVisibility"]
): RightDrawerFilters {
  const result = buildBaseFilters(formValues);
  addOptionalFilters(result, formValues, visibility);
  return result;
}
