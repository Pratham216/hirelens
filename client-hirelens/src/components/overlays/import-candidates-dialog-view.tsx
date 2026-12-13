import { ModalShell } from "@/components/primitives/modal-shell";
import type { useImportCandidatesDialog } from "@/hooks/dialog/use-import-candidates-dialog";
import { getGradingTitle } from "@/utils/map/grading-status";
import { JobSelectionFooter } from "../forms/job-selection-footer";
import { JobSelectionPhase } from "../forms/job-selection-phase";
import { GradingPhase } from "./import-dialog-grading-phase";

type ImportCandidatesDialogModel = ReturnType<typeof useImportCandidatesDialog>;

export interface ImportCandidatesDialogViewProps {
  dialog: ImportCandidatesDialogModel;
  open: boolean;
}

export function ImportCandidatesDialogView({
  dialog,
  open,
}: ImportCandidatesDialogViewProps) {
  const isGradingPhase = dialog.phase === "grading";
  return (
    <ModalShell
      description={
        isGradingPhase
          ? "Grading imported candidates against the job requirements"
          : "Select a job to import candidates from"
      }
      footer={
        isGradingPhase ? undefined : (
          <JobSelectionFooter
            handleClose={dialog.handleClose}
            handleImportClick={dialog.handleImportClick}
            isImporting={dialog.isImporting}
            selectedJobIds={dialog.selectedJobIds}
          />
        )
      }
      hideHeaderText={isGradingPhase}
      onOpenChange={(o) => {
        if (!o) {
          dialog.handleClose();
        }
      }}
      open={open}
      size="xl"
      title={
        isGradingPhase
          ? getGradingTitle(dialog.isGrading, dialog.gradingSucceeded)
          : "Import Candidates"
      }
    >
      {dialog.phase === "select" ? (
        <JobSelectionPhase
          companies={dialog.companies}
          companyCounts={dialog.companyCounts}
          companyFilter={dialog.companyFilter}
          isLoadingJobs={dialog.isLoadingJobs}
          jobCountLabelText={dialog.jobCountLabelText}
          jobListContent={dialog.jobListContent}
          locationCounts={dialog.locationCounts}
          locationFilter={dialog.locationFilter}
          locations={dialog.locations}
          search={dialog.search}
          selectedJobIds={dialog.selectedJobIds}
          setCompanyFilter={dialog.setCompanyFilter}
          setLocationFilter={dialog.setLocationFilter}
          setSearch={dialog.setSearch}
          setSelectedJobIds={dialog.setSelectedJobIds}
          setSourcingFilter={dialog.setSourcingFilter}
          sourcingCounts={dialog.sourcingCounts}
          sourcingFilter={dialog.sourcingFilter}
          sourcingOptions={dialog.sourcingOptions}
        />
      ) : null}

      {dialog.phase === "grading" ? (
        <GradingPhase
          candidates={dialog.candidates}
          elapsedTime={dialog.elapsedTime}
          gradingProgressMap={
            dialog.gradingProgressMap as Record<
              string,
              { done?: boolean; progress?: number }
            >
          }
          gradingSucceeded={dialog.gradingSucceeded}
          handleCancelGrading={dialog.handleCancelGrading}
          handleClose={dialog.handleClose}
          handleContinueInBackground={dialog.handleContinueInBackground}
          importCount={dialog.importCount}
          isBackgroundProcessing={dialog.isBackgroundProcessing}
          isCancelling={dialog.isCancelling}
          isGrading={dialog.isGrading}
          skippedCandidates={dialog.skippedCandidates}
          skippedCount={dialog.skippedCount}
          totalGraded={dialog.totalGraded}
        />
      ) : null}
    </ModalShell>
  );
}
