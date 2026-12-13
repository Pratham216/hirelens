import type React from "react";
import { useImportCandidatesDialog } from "@/hooks/dialog/use-import-candidates-dialog";
import type { FetchJobsForImport } from "@/hooks/flow/use-import-job-loader";
import { ImportCandidatesDialogView } from "./import-candidates-dialog-view";

interface ImportCandidatesDialogProps {
  open: boolean;
  onClose: () => void;
  targetJobId: string;
  onImportDone: () => void;
  fetchJobs: FetchJobsForImport;
}

const ImportCandidatesDialog: React.FC<ImportCandidatesDialogProps> = ({
  open,
  onClose,
  targetJobId,
  onImportDone,
  fetchJobs,
}) => {
  const dialog = useImportCandidatesDialog({
    open,
    onClose,
    targetJobId,
    onImportDone,
    fetchJobs,
  });

  return <ImportCandidatesDialogView dialog={dialog} open={open} />;
};


export interface SideDrawerDialogsViewProps {
  isImportDialogOpen: boolean;
  onCloseImportDialog: () => void;
  onImportDone?: () => void;
  fetchJobs: FetchJobsForImport;
  jobId: string;
}

export function SideDrawerDialogsView({
  isImportDialogOpen,
  onCloseImportDialog,
  onImportDone,
  fetchJobs,
  jobId,
}: SideDrawerDialogsViewProps) {
  return (
    <>
      <ImportCandidatesDialog
        fetchJobs={fetchJobs}
        onClose={onCloseImportDialog}
        onImportDone={() => {
          onCloseImportDialog();
          onImportDone?.();
        }}
        open={isImportDialogOpen}
        targetJobId={jobId}
      />
    </>
  );
}
