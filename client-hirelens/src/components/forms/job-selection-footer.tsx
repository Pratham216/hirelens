import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";

function ImportButtonLabel({ isImporting }: { isImporting: boolean }) {
  if (isImporting) {
    return (
      <span className="flex items-center justify-center gap-2">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        Importing...
      </span>
    );
  }
  return <>Import Candidates</>;
}

export function JobSelectionFooter({
  handleClose,
  handleImportClick,
  selectedJobIds,
  isImporting,
}: JobSelectionFooterProps) {
  const canImport = selectedJobIds.length > 0 && !isImporting;

  return (
    <div className="flex w-full gap-3">
      <SecondaryButton fullWidth onClick={handleClose} type="button">
        Cancel
      </SecondaryButton>
      <PrimaryButton
        disabled={!canImport}
        fullWidth
        isLoading={isImporting}
        loadingText="Importing..."
        onClick={handleImportClick}
        size="sm"
        type="button"
      >
        <ImportButtonLabel isImporting={isImporting} />
      </PrimaryButton>
    </div>
  );
}

export interface JobSelectionFooterProps {
  handleClose: () => void;
  handleImportClick: () => void;
  selectedJobIds: string[];
  isImporting: boolean;
}
