import type React from "react";
import { WarningStatusBadge } from "@/components/data-display/status-badge";
import { ProgressListContainer } from "@/components/feedback/progress-list-container";
import { ProgressStatusPill } from "@/components/feedback/status-pill";
import { UploadProcessActions } from "@/components/feedback/upload-process-actions";
import { PrimaryButton } from "@/components/primitives/primary-button";
import type {
  ImportCandidatePreview,
  SkippedCandidatePreview,
} from "@/types/job-more-details";

import {
  getGradingStatusLabel,
  getGradingTitle,
} from "@/utils/map/grading-status";
import { ProcessingPulseDot } from "../feedback/progress-badges";
import { ImportCandidateItem } from "./import-dialog-grading-item";

interface DuplicateCandidateItemProps {
  candidate: SkippedCandidatePreview;
}

const DuplicateCandidateItem: React.FC<DuplicateCandidateItemProps> = ({
  candidate,
}) => {
  const name =
    [candidate.firstName, candidate.lastName].filter(Boolean).join(" ") ||
    candidate.email ||
    "Unknown Candidate";

  return (
    <div className="my-1.5 flex items-center justify-between rounded-xl border border-warning-100 bg-warning-50/60 px-4 py-3">
      <div className="flex-1">
        <p className="font-medium text-fg text-sm" title={name}>
          {name}
        </p>
        {candidate.email ? (
          <p className="mt-0.5 text-fg-muted text-xs">{candidate.email}</p>
        ) : null}
      </div>
      <WarningStatusBadge label="Duplicate" />
    </div>
  );
};

export interface GradingPhaseProps {
  candidates: ImportCandidatePreview[];
  elapsedTime: string;
  gradingProgressMap: Record<string, { done?: boolean; progress?: number }>;
  gradingSucceeded: boolean;
  handleCancelGrading: () => void;
  handleClose: () => void;
  handleContinueInBackground: () => void;
  importCount: number;
  isBackgroundProcessing: boolean;
  isCancelling: boolean;
  isGrading: boolean;
  skippedCandidates: SkippedCandidatePreview[];
  skippedCount: number;
  totalGraded: number;
}

export const GradingPhase: React.FC<GradingPhaseProps> = ({
  candidates,
  elapsedTime,
  gradingProgressMap,
  gradingSucceeded,
  handleCancelGrading,
  handleClose,
  handleContinueInBackground,
  importCount,
  isBackgroundProcessing,
  isCancelling,
  isGrading,
  skippedCandidates,
  skippedCount,
  totalGraded,
}) => {
  const gradingTitle = getGradingTitle(isGrading, gradingSucceeded);
  const gradingStatusLabel = getGradingStatusLabel({
    isGrading,
    gradingSucceeded,
    totalGraded,
    importCount,
    elapsedTime,
  });

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex shrink-0 items-start gap-3 px-7 pt-6 pb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {isGrading ? <ProcessingPulseDot /> : null}
            <h3 className="font-semibold text-fg text-lg">{gradingTitle}</h3>
          </div>
          <p className="mt-1 text-fg-muted text-sm">
            {importCount} candidate{importCount === 1 ? "" : "s"} imported
            {skippedCount > 0 &&
              ` · ${skippedCount} duplicate${skippedCount === 1 ? "" : "s"} skipped`}
          </p>
        </div>
      </div>

      <ProgressListContainer layout="flex">
        {candidates.map((candidate) => (
          <ImportCandidateItem
            candidate={candidate}
            done={gradingProgressMap[candidate._id]?.done ?? false}
            key={candidate._id}
            progress={gradingProgressMap[candidate._id]?.progress ?? 50}
          />
        ))}
        {skippedCandidates.map((candidate) => (
          <DuplicateCandidateItem
            candidate={candidate}
            key={`${candidate.email ?? "no-email"}-${candidate.firstName ?? ""}-${candidate.lastName ?? ""}`}
          />
        ))}
      </ProgressListContainer>

      <div className="shrink-0">
        <div className="mx-7 mt-3 flex justify-center">
          <ProgressStatusPill>{gradingStatusLabel}</ProgressStatusPill>
        </div>

        {isGrading && !isBackgroundProcessing ? (
          <div className="px-7 py-5">
            <UploadProcessActions
              isCancelling={isCancelling}
              onCancel={handleCancelGrading}
              onContinueBackground={handleContinueInBackground}
            />
          </div>
        ) : null}

        {gradingSucceeded && !isGrading ? (
          <div className="px-7 py-5">
            <PrimaryButton
              fullWidth
              onClick={handleClose}
              size="sm"
              type="button"
            >
              Done
            </PrimaryButton>
          </div>
        ) : null}
      </div>
    </div>
  );
};
