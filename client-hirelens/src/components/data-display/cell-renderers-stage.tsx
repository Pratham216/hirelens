import {
  canonicalizeHiringStage,
  HIRING_STAGES,
  stripClientNotShortlistedMarker,
} from "@hirelens/contracts/hiring-stages";
import { memo, useMemo } from "react";
import type { Candidate, TableRow as TableRowType } from "@/types/candidate";
import { reasonsEqual } from "@/utils/format/compare";
import { StageMenu } from "../actions/stage-menu";
export interface StageCellRendererProps {
  row: TableRowType;
  allCandidates: Candidate[];
  rejectionReasonsMapping: Record<string, string[]>;
  onStageChange: (
    candidateUserId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  onRejectionReasonsUpdate: (candidateId: string, reasons: string[]) => void;
  hasRejectedReasons?: boolean;
  isDrawerOpen?: boolean;
}

export const StageCellRenderer = memo(
  StageCellRendererComponent,
  (prev, next) => {
    if (prev.row.id !== next.row.id) {
      return false;
    }
    if (prev.hasRejectedReasons !== next.hasRejectedReasons) {
      return false;
    }

    const prevCandidate = prev.allCandidates.find((c) => c._id === prev.row.id);
    const nextCandidate = next.allCandidates.find((c) => c._id === next.row.id);
    if (prevCandidate?.stage !== nextCandidate?.stage) {
      return false;
    }
    if (
      !reasonsEqual(prevCandidate?.rejectReason, nextCandidate?.rejectReason)
    ) {
      return false;
    }

    const prevReasons = prev.rejectionReasonsMapping[String(prev.row.id)];
    const nextReasons = next.rejectionReasonsMapping[String(next.row.id)];
    if (!reasonsEqual(prevReasons, nextReasons)) {
      return false;
    }

    return true;
  }
);

function StageCellRendererComponent({
  row,
  allCandidates,
  rejectionReasonsMapping,
  onStageChange,
  onRejectionReasonsUpdate,
  hasRejectedReasons = false,
}: StageCellRendererProps) {
  const candidate = allCandidates.find((c) => c._id === row.id);
  const stage = candidate?.stage
    ? canonicalizeHiringStage(candidate.stage, candidate.rejectReason)
    : HIRING_STAGES.SOURCED;

  const existingReasons = useMemo(
    () =>
      stripClientNotShortlistedMarker(
        candidate?.rejectReason ?? rejectionReasonsMapping[String(row.id)] ?? []
      ),
    [candidate?.rejectReason, rejectionReasonsMapping, row.id]
  );

  return (
    <div
      className="flex w-full min-w-0 max-w-full flex-col items-center overflow-visible"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.stopPropagation();
        }
      }}
      role="none"
    >
      <StageMenu
        currentStage={stage}
        existingReasons={existingReasons}
        hasRejectedReasons={hasRejectedReasons}
        layout={{
          width: "standard",
          fullWidth: false,
          size: "small",
        }}
        onStageChange={async (newStage, reasons) => {
          if (reasons) {
            onRejectionReasonsUpdate(String(row.id), reasons);
          }
          await onStageChange(String(row.id), newStage, reasons);
        }}
      />
    </div>
  );
}
