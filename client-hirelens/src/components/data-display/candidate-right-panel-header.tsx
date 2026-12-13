import { cn } from "@hirelens/client-utils/cn";
import { Download, Flag, Star, X } from "lucide-react";
import type { CandidateData, HiringStage } from "@/types/candidate-profile";
import { safeDownload } from "@/utils/map/job-adapters";
import { StageMenu } from "../actions/stage-menu";
import { ClientStageDisplay } from "./client-stage-display";
import { OtherAppliedJobsDropdown } from "./other-applied-jobs-dropdown";

const ICON_BTN =
  "flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg";

export interface CandidateActionBarProps {
  candidateData: CandidateData;
  isClient: boolean;
  isFav: boolean;
  canFlagCandidates: boolean;
  isDownloadingReport: boolean;
  onFavoriteToggle: () => void;
  onOpenFlagModal: () => void;
  onDownloadReport: () => Promise<void>;
  onClose: () => void;
}

/** Sticky bar at the top of the resume side of the candidate profile. */
export function CandidateActionBar({
  candidateData,
  isClient,
  isFav,
  canFlagCandidates,
  isDownloadingReport,
  onFavoriteToggle,
  onOpenFlagModal,
  onDownloadReport,
  onClose,
}: CandidateActionBarProps) {
  return (
    <div className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-border border-b bg-white/95 px-5 backdrop-blur">
      <span className="text-fg-muted text-sm">
        Application{" "}
        <span className="font-mono font-semibold text-fg">
          #{candidateData?.applicationNumber || "N/A"}
        </span>
      </span>

      <div className="ml-auto flex items-center gap-1">
        {!isClient && (
          <button
            aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
            aria-pressed={isFav}
            className={ICON_BTN}
            onClick={onFavoriteToggle}
            title={isFav ? "Remove from favourites" : "Add to favourites"}
            type="button"
          >
            <Star
              aria-hidden="true"
              className={cn(
                "h-4.5 w-4.5",
                isFav && "fill-warning-400 text-warning-500"
              )}
            />
          </button>
        )}
        {canFlagCandidates && (
          <button
            aria-label="Flag candidate"
            className={cn(ICON_BTN, "hover:text-danger-600")}
            onClick={onOpenFlagModal}
            title="Flag candidate"
            type="button"
          >
            <Flag aria-hidden="true" className="h-4.5 w-4.5" />
          </button>
        )}
        {!isClient && (
          <button
            className="ml-1 inline-flex h-9 items-center gap-2 rounded-lg bg-brand-700 px-3.5 font-medium text-sm text-white hover:bg-brand-600 disabled:opacity-60"
            disabled={isDownloadingReport}
            onClick={() => safeDownload(onDownloadReport)}
            type="button"
          >
            {isDownloadingReport ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <Download aria-hidden="true" className="h-4 w-4" />
            )}
            {isDownloadingReport ? "Generating…" : "Download report"}
          </button>
        )}
        <span className="mx-1 h-6 w-px bg-border" />
        <button
          aria-label="Close candidate profile"
          className={ICON_BTN}
          onClick={onClose}
          title="Close (Esc)"
          type="button"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export interface CandidateRightPanelHeaderProps {
  candidateData: CandidateData;
  candidateId: string | null;
  isClient: boolean;
  isFav: boolean;
  currentStage: HiringStage;
  stageMenuExistingReasons: string[];
  onStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
}

/** Hiring stage and the candidate's other applications. */
export function CandidateRightPanelHeader({
  candidateData,
  candidateId,
  isClient,
  isFav,
  currentStage,
  stageMenuExistingReasons,
  onStageChange,
}: CandidateRightPanelHeaderProps) {
  return (
    <section className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-white p-4">
      <div className="min-w-0">
        <p className="text-fg-muted text-xs">Hiring stage</p>
        <div className="mt-1.5">
          {isClient ? (
            <ClientStageDisplay
              currentStage={currentStage}
              rejectReason={candidateData?.rejectReason}
            />
          ) : (
            <StageMenu
              currentStage={currentStage}
              existingReasons={stageMenuExistingReasons}
              key={`stage-menu-${candidateId}`}
              layout={{ width: "wide", fullWidth: false, size: "medium" }}
              onStageChange={onStageChange}
            />
          )}
        </div>
      </div>
      {!isClient && (
        <div className="min-w-0">
          <p className="text-fg-muted text-xs">Also applied to</p>
          <div className="mt-1.5">
            <OtherAppliedJobsDropdown candidateData={candidateData} isFav={isFav} />
          </div>
        </div>
      )}
    </section>
  );
}
