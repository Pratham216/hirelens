import type { SetStateAction } from "react";
import { useCallback } from "react";
import { JobMoreDetailsLayout } from "@/components/data-display/job-layout";
import {
  useJobDetailsActions,
  useJobMoreDetailsUiState,
} from "@/hooks/flow/job-details-helpers";
import { useJobDetailsDerivedCounts } from "@/hooks/list/job-details-counts";
import { handleUploadFiles } from "@/hooks/media/file-picker";
import { useCandidateNavigation } from "@/hooks/nav/use-stepper";
import { useBackgroundProcessingPolling } from "@/hooks/progress/background-tasks-helpers";
import { getDisplayedCandidateCount } from "@/utils/filter/counts";
import type { JobMoreDetailsContentProps } from "./job-more-details-content-props";

export function JobMoreDetailsContent({
  applyFilters,
  fetchJobs,
  filters,
  hiringStageMutation,
  isClient,
  isPlaceholderData,
  jobData,
  jobId,
  jobStatusMutation,
  pagination,
  refetchJobData,
  resetFilters,
  setPagination,
  selectedCandidateId,
  setSelectedCandidateId,
  setShowOnlyFavorites,
  setSorting,
  showOnlyFavorites,
  sorting,
}: JobMoreDetailsContentProps) {
  const jobDetails = jobData.jobDetails;
  const allCandidates = jobData.candidates;

  const derivedCounts = useJobDetailsDerivedCounts(
    jobData,
    filters.selectedStages || []
  );

  const { handleHiringStageChange, handleJobStatusChange } =
    useJobDetailsActions({
      allCandidates,
      hiringStageMutation,
      jobStatusMutation,
      refetchJobData,
    });

  useBackgroundProcessingPolling({ allCandidates, jobDetails });

  const {
    isDrawerOpen,
    setIsDrawerOpen,
    rowSelection,
    setRowSelection,
    selectedCandidateIds,
    isUploadDialogOpen,
    uploadDialogInitialFiles,
    handleOpenUploadDialog,
    handleCloseUploadDialog,
    filteredCandidatesForTable,
    clientKanbanCandidates,
    rows,
  } = useJobMoreDetailsUiState(allCandidates, jobDetails, isClient, {
    showOnlyFavorites,
    setShowOnlyFavorites,
  });

  const handleShowOnlyFavoritesChange = useCallback(
    (next: SetStateAction<boolean>) => {
      setPagination((prev) =>
        prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
      );
      setShowOnlyFavorites(next);
    },
    [setPagination, setShowOnlyFavorites]
  );

  const {
    navigationCandidates,
    currentCandidateIndex,
    globalCandidatePosition,
    openCandidateProfile,
    closeCandidateProfile,
    handlePreviousCandidate,
    handleNextCandidate,
    handleClientColumnActionComplete,
  } = useCandidateNavigation({
    isClient,
    allCandidates,
    clientKanbanCandidates,
    selectedCandidateId,
    setSelectedCandidateId,
    pagination,
    setPagination,
    pageCount: derivedCounts.pageCount,
    isListSettled: !isPlaceholderData,
  });

  const displayedCandidateCount = getDisplayedCandidateCount({
    isClient,
    totalFilteredCount: derivedCounts.totalFilteredCount,
    clientKanbanCount: clientKanbanCandidates.length,
  });

  const filtersApplied = derivedCounts.filtersApplied;

  const stageCountsForCurrentView = derivedCounts.stageCountsForCurrentView;

  const isOpen = selectedCandidateId !== null;

  return (
    <JobMoreDetailsLayout
      allCandidates={allCandidates}
      applyFilters={applyFilters}
      candidateTypeCounts={derivedCounts.candidateTypeCounts}
      clientKanbanCandidates={clientKanbanCandidates}
      closeCandidateProfile={closeCandidateProfile}
      currentCandidateIndex={currentCandidateIndex}
      displayedCandidateCount={displayedCandidateCount}
      fetchJobDetails={() => refetchJobData().then(() => undefined)}
      fetchJobs={fetchJobs}
      filteredCandidatesForTable={filteredCandidatesForTable}
      filters={filters}
      filtersApplied={filtersApplied}
      globalCandidatePosition={globalCandidatePosition}
      handleClientColumnActionComplete={handleClientColumnActionComplete}
      handleCloseUploadDialog={handleCloseUploadDialog}
      handleHiringStageChange={handleHiringStageChange}
      handleJobStatusChange={handleJobStatusChange}
      handleNextCandidate={handleNextCandidate}
      handleOpenUploadDialog={handleOpenUploadDialog}
      handlePreviousCandidate={handlePreviousCandidate}
      hiringStageCounts={derivedCounts.hiringStageCounts}
      isClient={isClient}
      isDrawerOpen={isDrawerOpen}
      isOpen={isOpen}
      isPlaceholderData={isPlaceholderData}
      isUploadDialogOpen={isUploadDialogOpen}
      jobDetails={jobDetails}
      jobId={jobId}
      navigationCandidates={navigationCandidates}
      onUploadFiles={(args) => handleUploadFiles(args)}
      openCandidateProfile={openCandidateProfile}
      overallCandidateCount={derivedCounts.overallCandidateCount}
      pageCount={derivedCounts.pageCount}
      pagination={pagination}
      resetFilters={() => {
        resetFilters(jobDetails);
      }}
      rowSelection={rowSelection}
      rows={rows}
      selectedCandidateId={selectedCandidateId}
      selectedCandidateIds={selectedCandidateIds}
      setIsDrawerOpen={setIsDrawerOpen}
      setPagination={setPagination}
      setRowSelection={setRowSelection}
      setShowOnlyFavorites={handleShowOnlyFavoritesChange}
      setSorting={setSorting}
      showOnlyFavorites={showOnlyFavorites}
      sorting={sorting}
      stageCountsForCurrentView={stageCountsForCurrentView}
      totalFilteredCount={derivedCounts.totalFilteredCount}
      uploadDialogInitialFiles={uploadDialogInitialFiles}
    />
  );
}
