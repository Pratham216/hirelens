import type { JobMoreDetailsLayoutProps } from "@/components/data-display/job-layout-props";
import { RightDrawer } from "./side-drawer";
import { UploadDialog } from "./upload-dialog-modal";

export type RecruiterSidePanelsProps = Pick<
  JobMoreDetailsLayoutProps,
  | "allCandidates"
  | "applyFilters"
  | "fetchJobDetails"
  | "filters"
  | "handleCloseUploadDialog"
  | "handleOpenUploadDialog"
  | "isOpen"
  | "isDrawerOpen"
  | "isUploadDialogOpen"
  | "jobDetails"
  | "jobId"
  | "overallCandidateCount"
  | "setIsDrawerOpen"
  | "uploadDialogInitialFiles"
  | "onUploadFiles"
  | "fetchJobs"
>;

export function RecruiterSidePanels({
  applyFilters,
  fetchJobDetails,
  filters,
  handleCloseUploadDialog,
  handleOpenUploadDialog,
  isOpen,
  isDrawerOpen,
  isUploadDialogOpen,
  jobDetails,
  jobId,
  setIsDrawerOpen,
  uploadDialogInitialFiles,
  onUploadFiles,
  fetchJobs,
}: RecruiterSidePanelsProps) {
  return (
    <>
      <RightDrawer
        applyFilters={applyFilters}
        fetchJobs={fetchJobs}
        filters={filters}
        isCandidateProfileOpen={isOpen}
        isOpen={isDrawerOpen}
        jobId={jobId ?? ""}
        onImportDone={fetchJobDetails}
        onOpenUploadDialog={handleOpenUploadDialog}
        onToggle={setIsDrawerOpen}
      />

      {jobId && (
        <UploadDialog
          fetchJobDetails={fetchJobDetails}
          initialFiles={uploadDialogInitialFiles}
          isOpen={isUploadDialogOpen}
          jobId={jobId}
          jobTitle={
            jobDetails?.jobTitle ||
            jobDetails?.job_title ||
            jobDetails?.title ||
            ""
          }
          onClose={handleCloseUploadDialog}
          onOpenUploadDialog={handleOpenUploadDialog}
          onUploadFiles={onUploadFiles}
        />
      )}
    </>
  );
}
