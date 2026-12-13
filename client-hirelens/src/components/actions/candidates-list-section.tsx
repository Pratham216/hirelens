import type { JobMoreDetailsLayoutProps } from "@/components/data-display/job-layout-props";
import { FILTER_DEFAULTS } from "@/constants/job-filter-defaults.constants";
import { KanbanBoard } from "../data-display/kanban-board-view";
import { ReactRankingTable } from "../data-display/react-ranking-table";
import { AppliedFilters } from "../forms/applied-filters";

export type CandidatesListSectionProps = Pick<
  JobMoreDetailsLayoutProps,
  | "applyFilters"
  | "clientKanbanCandidates"
  | "filteredCandidatesForTable"
  | "filters"
  | "handleClientColumnActionComplete"
  | "handleHiringStageChange"
  | "isClient"
  | "isDrawerOpen"
  | "isPlaceholderData"
  | "jobDetails"
  | "openCandidateProfile"
  | "pageCount"
  | "pagination"
  | "resetFilters"
  | "rowSelection"
  | "rows"
  | "setPagination"
  | "setRowSelection"
  | "setShowOnlyFavorites"
  | "setSorting"
  | "showOnlyFavorites"
  | "sorting"
  | "totalFilteredCount"
>;

export function CandidatesListSection({
  applyFilters,
  clientKanbanCandidates,
  filteredCandidatesForTable,
  filters,
  handleClientColumnActionComplete,
  handleHiringStageChange,
  isClient,
  isDrawerOpen,
  isPlaceholderData,
  jobDetails,
  openCandidateProfile,
  pageCount,
  pagination,
  resetFilters,
  rowSelection,
  rows,
  setPagination,
  setRowSelection,
  setShowOnlyFavorites,
  setSorting,
  showOnlyFavorites,
  sorting,
  totalFilteredCount,
}: CandidatesListSectionProps) {
  return (
    <div className="flex flex-1 flex-col">
      <AppliedFilters
        filters={filters}
        onRemoveFavorite={() => {
          setShowOnlyFavorites(false);
        }}
        onRemoveFilter={(filter: string) => {
          applyFilters({
            [filter]: FILTER_DEFAULTS[filter as keyof typeof FILTER_DEFAULTS],
          });
        }}
        onReset={() => {
          resetFilters();
          setShowOnlyFavorites(false);
        }}
        showOnlyFavorites={showOnlyFavorites}
      />

      {isClient ? (
        <KanbanBoard
          candidates={clientKanbanCandidates}
          handleHiringStageChange={handleHiringStageChange}
          jobDetails={jobDetails}
          onClientColumnActionComplete={handleClientColumnActionComplete}
          openCandidateProfile={openCandidateProfile}
        />
      ) : (
        <ReactRankingTable
          allCandidates={filteredCandidatesForTable}
          filters={filters}
          handleHiringStageChange={handleHiringStageChange}
          isDrawerOpen={isDrawerOpen}
          jobDetails={jobDetails}
          loading={isPlaceholderData}
          openCandidateProfile={openCandidateProfile}
          pageCount={pageCount}
          pagination={pagination}
          rowSelection={rowSelection}
          rows={rows}
          setPagination={setPagination}
          setRowSelection={setRowSelection}
          setSorting={setSorting}
          showOnlyFavorites={showOnlyFavorites}
          sorting={sorting}
          totalFilteredCount={totalFilteredCount}
        />
      )}
    </div>
  );
}
