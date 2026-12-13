import type React from "react";
import { OverlayButton } from "@/components/primitives/overlay-button";
import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import { getKanbanGenderExperienceLabel } from "@/utils/map/experience";
import { getKanbanCandidateName } from "@/utils/map/kanban-card";
import {
  getKanbanScreeningComments,
} from "@/utils/map/kanban-screening";
import {
  getKanbanCardAriaLabel,
  getKanbanCardClassName,
} from "./kanban-candidate-card.helpers";
import { KanbanCardHeader } from "./kanban-card-header";
import { ScreeningCommentsSection } from "./screening-comments-section";

interface KanbanCardData {
  candidate: Candidate;
  jobDetails: JobDetails | null;
}

interface KanbanCardVisual {
  isDragging: boolean;
  notShortlistedReason?: string;
  statusBadge?: string;
  footer?: React.ReactNode;
}

interface KanbanCardPosition {
  columnId?: string;
  columnIndex?: number;
  columnCount?: number;
}

interface KanbanCardHandlers {
  onCardClick: (candidateId: string) => void;
}

export interface KanbanCandidateCardProps {
  data: KanbanCardData;
  visual: KanbanCardVisual;
  handlers: KanbanCardHandlers;
  position?: KanbanCardPosition;
}

export const KanbanCandidateCard: React.FC<KanbanCandidateCardProps> = ({
  data,
  visual,
  handlers,
  position,
}) => {
  const { candidate, jobDetails } = data;
  const { isDragging, notShortlistedReason, statusBadge, footer } = visual;
  const { onCardClick } = handlers;
  const columnId = position?.columnId;
  const columnIndex = position?.columnIndex;
  const columnCount = position?.columnCount;
  const fullName = getKanbanCandidateName(candidate);
  const genderExperienceLabel = getKanbanGenderExperienceLabel(
    candidate,
    jobDetails
  );
  const screeningComments = getKanbanScreeningComments(candidate.comments);

  return (
    <article
      aria-label={getKanbanCardAriaLabel(
        fullName,
        columnId,
        columnIndex,
        columnCount
      )}
      className={getKanbanCardClassName(isDragging)}
      data-candidate-id={candidate._id}
      draggable
    >
      <KanbanCardHeader
        fullName={fullName}
        genderExperienceLabel={genderExperienceLabel}
        screeningScore={candidate.screeningScore}
        stage={candidate.stage}
        statusBadge={statusBadge}
      />

      {notShortlistedReason ? (
        <div className="mt-3 mr-20 rounded-lg border border-danger-500 bg-danger-500/10 px-2.5 py-2">
          <div className="font-semibold text-danger-600 text-xs uppercase tracking-wide">
            Not Shortlisted Reason
          </div>
          <p className="mt-1 whitespace-pre-wrap break-words text-danger-600 text-xs">
            {notShortlistedReason}
          </p>
        </div>
      ) : null}

      <ScreeningCommentsSection comments={screeningComments} />

      {footer ? (
        <div className="relative z-10 mt-4 border-border border-t pt-3">
          {footer}
        </div>
      ) : null}
      <OverlayButton
        className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-signal-500 focus-visible:outline-offset-2"
        label={`Open profile for ${fullName}`}
        onClick={() => onCardClick(candidate._id)}
      />
    </article>
  );
};
