import { cn } from "@hirelens/client-utils/cn";
import { JobHeader } from "@/components/data-display/job-header";
import { StatsCards } from "@/components/data-display/stat-cards";
import { CandidatesListSection } from "../actions/candidates-list-section";
import { RecruiterSidePanels } from "../overlays/recruiter-side-panels";
import { JobLayoutProfileView } from "./job-layout-profile-view";
import type { JobMoreDetailsLayoutProps } from "./job-layout-props";
import { JobLayoutToolbarView } from "./job-layout-toolbar-view";

export function JobMoreDetailsLayout({
  allCandidates,
  applyFilters,
  candidateTypeCounts,
  clientKanbanCandidates,
  closeCandidateProfile,
  currentCandidateIndex,
  displayedCandidateCount,
  fetchJobDetails,
  filteredCandidatesForTable,
  filters,
  filtersApplied,
  globalCandidatePosition,
  handleCloseUploadDialog,
  handleClientColumnActionComplete,
  handleHiringStageChange,
  handleJobStatusChange,
  handleNextCandidate,
  handleOpenUploadDialog,
  handlePreviousCandidate,
  hiringStageCounts,
  isClient,
  isDrawerOpen,
  isOpen,
  isPlaceholderData,
  isUploadDialogOpen,
  jobDetails,
  jobId,
  navigationCandidates,
  openCandidateProfile,
  overallCandidateCount,
  pageCount,
  pagination,
  resetFilters,
  rowSelection,
  rows,
  selectedCandidateId,
  selectedCandidateIds,
  setIsDrawerOpen,
  setPagination,
  setRowSelection,
  setShowOnlyFavorites,
  setSorting,
  showOnlyFavorites,
  sorting,
  stageCountsForCurrentView,
  totalFilteredCount,
  uploadDialogInitialFiles,
  onUploadFiles,
  fetchJobs,
}: JobMoreDetailsLayoutProps) {
  return (
    <>
      <div className="fade-in relative flex w-full animate-in overflow-x-hidden duration-500">
        <div
          className={cn(
            "min-w-0 flex-1 pr-2 pl-36 transition-margin duration-300 ease-in-out",
            isDrawerOpen ? "mr-90" : "mr-0"
          )}
        >
          <div className="mt-15 box-border flex min-h-dashboard w-full max-w-full flex-col overflow-x-hidden px-2">
            <JobHeader
              handleJobStatusChange={handleJobStatusChange}
              isClient={isClient}
              isDrawerOpen={isDrawerOpen}
              jobDetails={jobDetails}
              jobId={jobId ?? ""}
              overallCandidateCount={
                isClient ? displayedCandidateCount : overallCandidateCount
              }
            />
            {!isClient && (
              <StatsCards
                allCandidates={allCandidates}
                applyFilters={applyFilters}
                filteredCandidates={allCandidates}
                filteredHiringStageCounts={hiringStageCounts}
                isDrawerOpen={isDrawerOpen}
                selectedStages={filters.selectedStages}
              />
            )}
            <JobLayoutToolbarView
              applyFilters={applyFilters}
              candidateTypeCounts={candidateTypeCounts}
              displayedCandidateCount={displayedCandidateCount}
              filters={filters}
              filtersApplied={filtersApplied}
              hiringStageCounts={hiringStageCounts}
              isClient={isClient}
              isDrawerOpen={isDrawerOpen}
              jobDetails={jobDetails}
              jobId={jobId}
              selectedCandidateIds={selectedCandidateIds}
              setShowOnlyFavorites={setShowOnlyFavorites}
              setSorting={setSorting}
              showOnlyFavorites={showOnlyFavorites}
              sorting={sorting}
              stageCountsForCurrentView={stageCountsForCurrentView}
            />
            <CandidatesListSection
              applyFilters={applyFilters}
              clientKanbanCandidates={clientKanbanCandidates}
              filteredCandidatesForTable={filteredCandidatesForTable}
              filters={filters}
              handleClientColumnActionComplete={
                handleClientColumnActionComplete
              }
              handleHiringStageChange={handleHiringStageChange}
              isClient={isClient}
              isDrawerOpen={isDrawerOpen}
              isPlaceholderData={isPlaceholderData}
              jobDetails={jobDetails}
              openCandidateProfile={openCandidateProfile}
              pageCount={pageCount}
              pagination={pagination}
              resetFilters={resetFilters}
              rowSelection={rowSelection}
              rows={rows}
              setPagination={setPagination}
              setRowSelection={setRowSelection}
              setShowOnlyFavorites={setShowOnlyFavorites}
              setSorting={setSorting}
              showOnlyFavorites={showOnlyFavorites}
              sorting={sorting}
              totalFilteredCount={totalFilteredCount}
            />
          </div>
          <JobLayoutProfileView
            allCandidates={allCandidates}
            closeCandidateProfile={closeCandidateProfile}
            currentCandidateIndex={currentCandidateIndex}
            filters={filters}
            globalCandidatePosition={globalCandidatePosition}
            handleClientColumnActionComplete={handleClientColumnActionComplete}
            handleHiringStageChange={handleHiringStageChange}
            handleNextCandidate={handleNextCandidate}
            handlePreviousCandidate={handlePreviousCandidate}
            isClient={isClient}
            isOpen={isOpen}
            navigationCandidates={navigationCandidates}
            selectedCandidateId={selectedCandidateId}
            totalFilteredCount={totalFilteredCount}
          />
        </div>
      </div>
      {!isClient && (
        <RecruiterSidePanels
          allCandidates={allCandidates}
          applyFilters={applyFilters}
          fetchJobDetails={fetchJobDetails}
          fetchJobs={fetchJobs}
          filters={filters}
          handleCloseUploadDialog={handleCloseUploadDialog}
          handleOpenUploadDialog={handleOpenUploadDialog}
          isDrawerOpen={isDrawerOpen}
          isOpen={isOpen}
          isUploadDialogOpen={isUploadDialogOpen}
          jobDetails={jobDetails}
          jobId={jobId}
          onUploadFiles={onUploadFiles}
          overallCandidateCount={overallCandidateCount}
          setIsDrawerOpen={setIsDrawerOpen}
          uploadDialogInitialFiles={uploadDialogInitialFiles}
        />
      )}
    </>
  );
}
