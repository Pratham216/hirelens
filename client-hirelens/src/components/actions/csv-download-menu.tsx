import { Download } from "lucide-react";
import React from "react";
import { MenuPopover } from "@/components/primitives/menu-popover";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { useNotify } from "@/hooks/feedback/use-notify";
import { useExportCandidatesCsvMutation } from "@/hooks/mutation/export-candidates-csv";
import type { AllFilters } from "@/types/candidate";
import { CsvDownloadMenuContent } from "./csv-download-menu-content";
import {
  buildExportBody,
  getExportErrorMessage,
  getStageCount,
  getStageLabel,
} from "./csv-download-menu-view-model";
export interface Props {
  jobId: string;
  jobTitle?: string;
  filters: AllFilters;

  filtersApplied?: boolean;

  counts?: {
    all: number;
    shortlisted: number;
    didNotPick: number;
    rejected: number;
    quit: number;
  };
  selectedCandidateIds?: string[];
}

export const CsvDownloadMenu: React.FC<Props> = ({
  jobId,
  jobTitle,
  filters,
  filtersApplied,
  counts: providedCounts,
  selectedCandidateIds,
}) => {
  const notify = useNotify();
  const [open, setOpen] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const exportMutation = useExportCandidatesCsvMutation();

  const hasSelections = Boolean(
    selectedCandidateIds && selectedCandidateIds.length > 0
  );

  const triggerDownload = async (stageParam?: string) => {
    if (isDownloading) {
      return;
    }

    const count = getStageCount(
      stageParam,
      providedCounts,
      selectedCandidateIds,
      hasSelections
    );
    if (count !== undefined && count <= 0) {
      notify.error("No candidate to download");
      setOpen(false);
      return;
    }

    setIsDownloading(true);
    const stageLabel = getStageLabel(stageParam);

    const loadingToast = notify.loading(
      hasSelections
        ? "Preparing CSV for selected candidates..."
        : `Preparing CSV export: ${stageLabel}...`
    );

    const body = buildExportBody(stageParam, filters, selectedCandidateIds);
    const title = jobTitle || "Unknown Job";
    const stage = hasSelections
      ? "selected candidates"
      : getStageLabel(stageParam);

    await exportMutation
      .mutateAsync({
        jobId,
        body,
        fileName: `hirelens_${title}_${stage}.csv`,
        successMessage: hasSelections
          ? "CSV exported successfully for selected candidates"
          : `CSV exported successfully: ${stageLabel}`,
      })
      .then(
        () => {
          notify.dismiss(loadingToast);
          setOpen(false);
          setIsDownloading(false);
        },
        async (error) => {
          const errorMessage = await getExportErrorMessage(error);
          notify.dismiss(loadingToast);
          notify.error(errorMessage);
          setIsDownloading(false);
        }
      );
  };

  const buttonContent = isDownloading ? (
    <span className="flex items-center gap-2">
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-border-strong border-t-transparent" />
      <span>Preparing CSV...</span>
    </span>
  ) : (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <Download aria-hidden="true" className="h-4 w-4" />
      {hasSelections
        ? `Download (${selectedCandidateIds?.length || 0} selected)`
        : `Download CSV${filtersApplied ? " (filtered)" : ""}`}
    </span>
  );

  if (hasSelections) {
    return (
      <SecondaryButton
        disabled={isDownloading}
        onClick={() => triggerDownload("all")}
        className="h-10 rounded-lg px-4" tone="brand-solid"
      >
        {buttonContent}
      </SecondaryButton>
    );
  }

  return (
    <MenuPopover
      onOpenChange={setOpen}
      open={open}
      showArrow
      trigger={
        <SecondaryButton disabled={isDownloading} className="h-10 rounded-lg px-4" tone="brand-solid">
          {buttonContent}
        </SecondaryButton>
      }
    >
      <CsvDownloadMenuContent
        counts={providedCounts}
        onDownload={triggerDownload}
      />
    </MenuPopover>
  );
};
