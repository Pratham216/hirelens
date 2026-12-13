import {
  ClientCandidatesToolbar,
  RecruiterCandidatesToolbar,
} from "@/components/actions/candidate-toolbar";
import type { AllFilters, HiringStageCounts } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import type {
  JobMoreDetailsLayoutProps,
  StageCountsForCurrentView,
} from "./job-layout-props";
export interface JobLayoutToolbarViewProps {
  isClient: boolean;
  applyFilters: JobMoreDetailsLayoutProps["applyFilters"];
  candidateTypeCounts: JobMoreDetailsLayoutProps["candidateTypeCounts"];
  filters: AllFilters;
  hiringStageCounts: HiringStageCounts;
  isDrawerOpen: boolean;
  setSorting: JobMoreDetailsLayoutProps["setSorting"];
  sorting: JobMoreDetailsLayoutProps["sorting"];
  displayedCandidateCount: number;
  filtersApplied: boolean;
  jobDetails: JobDetails | null;
  jobId: string | undefined;
  selectedCandidateIds: string[];
  setShowOnlyFavorites: JobMoreDetailsLayoutProps["setShowOnlyFavorites"];
  showOnlyFavorites: boolean;
  stageCountsForCurrentView: StageCountsForCurrentView;
}

export function JobLayoutToolbarView({
  isClient,
  applyFilters,
  candidateTypeCounts,
  filters,
  hiringStageCounts,
  isDrawerOpen,
  setSorting,
  sorting,
  displayedCandidateCount,
  filtersApplied,
  jobDetails,
  jobId,
  selectedCandidateIds,
  setShowOnlyFavorites,
  showOnlyFavorites,
  stageCountsForCurrentView,
}: JobLayoutToolbarViewProps) {
  const filtersSectionProps = {
    applyFilters,
    candidateTypeCounts,
    filters,
    hiringStageCounts,
    layout: { isClient, isDrawerOpen },
    setSorting,
    sorting,
  };

  if (isClient) {
    return (
      <ClientCandidatesToolbar
        {...filtersSectionProps}
        displayedCandidateCount={displayedCandidateCount}
      />
    );
  }

  return (
    <RecruiterCandidatesToolbar
      {...filtersSectionProps}
      displayedCandidateCount={displayedCandidateCount}
      filtersApplied={filtersApplied}
      jobDetails={jobDetails}
      jobId={jobId}
      selectedCandidateIds={selectedCandidateIds}
      setShowOnlyFavorites={setShowOnlyFavorites}
      showOnlyFavorites={showOnlyFavorites}
      stageCountsForCurrentView={stageCountsForCurrentView}
    />
  );
}
