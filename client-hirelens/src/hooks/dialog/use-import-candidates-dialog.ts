import { useState } from "react";
import { useImportGradingActions } from "../flow/import-grading-actions";
import type { FetchJobsForImport } from "../flow/use-import-job-loader";
import { useImportJobLoader } from "../flow/use-import-job-loader";

export interface UseImportCandidatesDialogParams {
  open: boolean;
  onClose: () => void;
  targetJobId: string;
  onImportDone: () => void;
  fetchJobs: FetchJobsForImport;
}

export function useImportCandidatesDialog({
  open,
  onClose,
  targetJobId,
  onImportDone,
  fetchJobs,
}: UseImportCandidatesDialogParams) {
  const [phase, setPhase] = useState<"select" | "grading">("select");

  const loader = useImportJobLoader({
    open,
    phase,
    setPhase,
    targetJobId,
    fetchJobs,
  });

  const grading = useImportGradingActions({
    targetJobId,
    onImportDone,
    onClose,
    open,
    resetFilters: loader.resetFilters,
    selectedJobIds: loader.selectedJobIds,
    selectedJobTitle: loader.selectedJobTitle,
    phase,
    setPhase,
  });

  return {
    phase: grading.phase,
    handleClose: grading.handleClose,
    handleImportClick: grading.handleImportClick,
    isImporting: grading.isImporting,
    jobCountLabelText: loader.jobCountLabelText,
    jobListContent: loader.jobListContent,
    search: loader.search,
    selectedJobIds: loader.selectedJobIds,
    setSearch: loader.setSearch,
    setSelectedJobIds: loader.setSelectedJobIds,
    locationFilter: loader.locationFilter,
    setLocationFilter: loader.setLocationFilter,
    companyFilter: loader.companyFilter,
    setCompanyFilter: loader.setCompanyFilter,
    sourcingFilter: loader.sourcingFilter,
    setSourcingFilter: loader.setSourcingFilter,
    locations: loader.locations,
    locationCounts: loader.locationCounts,
    companies: loader.companies,
    companyCounts: loader.companyCounts,
    sourcingOptions: loader.sourcingOptions,
    sourcingCounts: loader.sourcingCounts,
    isLoadingJobs: loader.isLoadingJobs,
    candidates: grading.candidates,
    elapsedTime: grading.elapsedTime,
    gradingProgressMap: grading.gradingProgressMap,
    gradingSucceeded: grading.gradingSucceeded,
    handleCancelGrading: grading.handleCancelGrading,
    handleContinueInBackground: grading.handleContinueInBackground,
    importCount: grading.importCount,
    isBackgroundProcessing: grading.isBackgroundProcessing,
    isCancelling: grading.isCancelling,
    isGrading: grading.isGrading,
    skippedCandidates: grading.skippedCandidates,
    skippedCount: grading.skippedCount,
    totalGraded: grading.totalGraded,
  };
}
