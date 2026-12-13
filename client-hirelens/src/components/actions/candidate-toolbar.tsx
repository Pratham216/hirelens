import type {
  FiltersSectionSharedProps,
  JobMoreDetailsLayoutProps,
  StageCountsForCurrentView,
} from "@/components/data-display/job-layout-props";
import { ShowFavouritesButton } from "@/components/primitives/show-favourites-button";
import { getJobTitle } from "@/utils/validate/fields";
import { FiltersSection } from "../forms/filters-section";
import { CsvDownloadMenu } from "./csv-download-menu";

interface ClientCandidatesToolbarProps extends FiltersSectionSharedProps {
  displayedCandidateCount: number;
}

export function ClientCandidatesToolbar({
  applyFilters,
  candidateTypeCounts,
  displayedCandidateCount,
  filters,
  hiringStageCounts,
  layout,
  setSorting,
  sorting,
}: ClientCandidatesToolbarProps) {
  return (
    <div className="mt-2 mb-2 flex items-center justify-between gap-3">
      <h1 className="font-semibold text-2xl tracking-tight">
        Candidates ({displayedCandidateCount})
      </h1>
      <FiltersSection
        applyFilters={applyFilters}
        candidateTypeCounts={candidateTypeCounts}
        filters={filters}
        hiringStageCounts={hiringStageCounts}
        layout={layout}
        setSorting={setSorting}
        sorting={sorting}
      />
    </div>
  );
}

interface RecruiterCandidatesToolbarProps extends FiltersSectionSharedProps {
  displayedCandidateCount: number;
  filtersApplied: boolean;
  jobDetails: JobMoreDetailsLayoutProps["jobDetails"];
  jobId: string | undefined;
  selectedCandidateIds: string[];
  setShowOnlyFavorites: JobMoreDetailsLayoutProps["setShowOnlyFavorites"];
  showOnlyFavorites: boolean;
  stageCountsForCurrentView: StageCountsForCurrentView;
}

export function RecruiterCandidatesToolbar({
  applyFilters,
  candidateTypeCounts,
  displayedCandidateCount,
  filters,
  filtersApplied,
  hiringStageCounts,
  jobDetails,
  jobId,
  layout,
  selectedCandidateIds,
  setShowOnlyFavorites,
  setSorting,
  showOnlyFavorites,
  sorting,
  stageCountsForCurrentView,
}: RecruiterCandidatesToolbarProps) {
  return (
    <div className="mt-6 mb-3 flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <h2 className="font-semibold text-xl tracking-tight">
          Candidates ({displayedCandidateCount})
        </h2>
        <ShowFavouritesButton
          active={showOnlyFavorites}
          onClick={() => setShowOnlyFavorites((prev) => !prev)}
        />
      </div>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
        <FiltersSection
          applyFilters={applyFilters}
          candidateTypeCounts={candidateTypeCounts}
          filters={filters}
          hiringStageCounts={hiringStageCounts}
          layout={layout}
          setSorting={setSorting}
          sorting={sorting}
        />
        <CsvDownloadMenu
          counts={stageCountsForCurrentView}
          filters={filters}
          filtersApplied={filtersApplied}
          jobId={jobId || ""}
          jobTitle={getJobTitle(jobDetails)}
          selectedCandidateIds={selectedCandidateIds}
        />
      </div>
    </div>
  );
}
