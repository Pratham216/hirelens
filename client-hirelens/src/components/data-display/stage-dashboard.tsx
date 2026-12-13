import { StageDropdown } from "@/components/actions/stage-dropdown";
import CandidateProfile from "@/components/data-display/candidate-profile";
import { DashboardCandidatesTable } from "@/components/data-display/dashboard-candidates-table";
import { CompanyDropdown } from "@/components/forms/company-dropdown";
import { DashboardAppliedFilters } from "@/components/forms/dashboard-applied-filters";
import { LocationDropdown } from "@/components/forms/location-dropdown";
import {
  DashboardSearchBar,
  LoadingState,
  PageHeader,
  PageShell,
} from "@/components/layout/stage-dashboard-shell";
import { DashboardPagination } from "@/components/navigation/pagination";
import { useDashboardProfileNavigation } from "@/hooks/flow/use-dashboard";
import {
  type UseDashboardCandidatesOptions,
  useDashboardCandidates,
} from "@/hooks/list/dashboard-filters-helpers";
import { useDashboardDropdownsData } from "@/hooks/query/use-dashboard-queries";

export interface StageDashboardPageProps {
  title: string;
  viewType: UseDashboardCandidatesOptions["viewType"];
  stages: string[];
  isGroupStage: (stage: string) => boolean;
  searchPlaceholder?: string;
  onJobClick: (jobId: string) => void;
}

export function StageDashboardPage({
  title,
  viewType,
  stages,
  isGroupStage,
  searchPlaceholder = "Search by name, email, job applied...",
  onJobClick,
}: StageDashboardPageProps) {
  const state = useDashboardCandidates({
    viewType,
    initialStageFilter: ["All"],
  });

  const {
    selectedCandidateId,
    setSelectedCandidateId,
    currentCandidateIndex,
    handleNextCandidate,
    handlePreviousCandidate,
  } = useDashboardProfileNavigation({
    filteredCandidates: state.filteredCandidates,
  });

  const { hasMultipleCompanies, companies, locations } =
    useDashboardDropdownsData({
      locationCounts: state.locationCounts,
    });

  const displayedCount = state.showOnlyFavorites
    ? state.filteredCandidates.length
    : state.total;

  return (
    <PageShell>
      <PageHeader
        count={displayedCount}
        onToggleFavorites={() => {
          state.setShowOnlyFavorites((prev) => !prev);
        }}
        showOnlyFavorites={state.showOnlyFavorites}
        title={title}
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DashboardSearchBar
          onChange={(value) => state.setSearchTerm(value)}
          placeholder={searchPlaceholder}
          value={state.searchTerm}
        />

        <div className="flex w-full flex-wrap gap-4 sm:w-auto">
          {hasMultipleCompanies && (
            <CompanyDropdown
              companies={companies}
              companyCounts={state.companyCounts}
              companyFilter={state.companyFilter}
              onCompanyChange={(f) => {
                state.setCompanyFilter(f);
                state.setPage(1);
              }}
            />
          )}
          <LocationDropdown
            locationCounts={state.locationCounts}
            locationFilter={state.locationFilter}
            locations={locations}
            onLocationChange={(f) => {
              state.setLocationFilter(f);
              state.setPage(1);
            }}
          />
          <StageDropdown
            onStageChange={(f) => {
              state.setStageFilter(f);
              state.setPage(1);
            }}
            stageCounts={state.stageCounts}
            stageFilter={state.stageFilter}
            stages={stages}
          />
        </div>
      </div>

      <DashboardAppliedFilters
        companyFilter={state.companyFilter}
        locationFilter={state.locationFilter}
        onRemoveCompany={() => {
          state.setCompanyFilter([]);
          state.setPage(1);
        }}
        onRemoveFavorites={() => {
          state.setShowOnlyFavorites(false);
        }}
        onRemoveLocation={() => {
          state.setLocationFilter([]);
          state.setPage(1);
        }}
        onRemoveSearch={() => state.setSearchTerm("")}
        onRemoveStage={() => {
          state.setStageFilter(["All"]);
          state.setPage(1);
        }}
        onReset={() => {
          state.setSearchTerm("");
          state.setCompanyFilter([]);
          state.setLocationFilter([]);
          state.setStageFilter(["All"]);
          state.setShowOnlyFavorites(false);
          state.setPage(1);
        }}
        searchTerm={state.searchTerm}
        showOnlyFavorites={state.showOnlyFavorites}
        stageFilter={state.stageFilter}
      />

      {state.loading ? (
        <LoadingState message="Loading candidates..." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
          <DashboardCandidatesTable
            candidates={state.filteredCandidates}
            onJobClick={onJobClick}
            onRowClick={setSelectedCandidateId}
            onStageChange={state.handleStageChange}
          />
          <DashboardPagination
            filteredCount={state.filteredCandidates.length}
            limit={state.limit}
            page={state.page}
            setLimit={state.setLimit}
            setPage={state.setPage}
            showOnlyFavorites={state.showOnlyFavorites}
            total={state.total}
            totalPages={state.totalPages}
          />
        </div>
      )}

      <CandidateProfile
        allCandidates={state.filteredCandidates}
        candidateId={selectedCandidateId}
        currentCandidateIndex={currentCandidateIndex}
        handleHiringStageChange={async (candidateId, newStage, reasons) => {
          const candidate = state.filteredCandidates.find(
            (c) => c._id === candidateId
          );
          await state.handleStageChange(
            candidateId,
            candidate?.jobId || "",
            newStage,
            reasons
          );
          if (!isGroupStage(newStage)) {
            setSelectedCandidateId(null);
          }
        }}
        isOpen={selectedCandidateId !== null}
        onClose={() => setSelectedCandidateId(null)}
        onNext={handleNextCandidate}
        onPrevious={handlePreviousCandidate}
        totalCount={displayedCount}
      />
    </PageShell>
  );
}
